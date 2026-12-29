package com.avoverseas.backend.auth;

import com.avoverseas.backend.auth.security.JwtTokenProvider;
import com.avoverseas.backend.common.EmailService;
import com.avoverseas.backend.user.User;
import com.avoverseas.backend.user.UserRepository;
import com.avoverseas.backend.user.UserRole;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.security.SecureRandom;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtTokenProvider tokenProvider;

    public record RegisterRequest(String name, String email, String password, String role) {}
    public record LoginRequest(String email, String password) {}
    public record AuthResponse(String token, String id, String name, String email, String role) {}

    @Autowired
    private EmailService emailService;

    private record OtpEntry(String code, Instant expiresAt) {}
    private final Map<String, OtpEntry> otpStore = new ConcurrentHashMap<>();
    private final SecureRandom secureRandom = new SecureRandom();

    public record EmailRequest(String email) {}
    public record VerifyOtpRequest(String email, String otp) {}
    public record ResetPasswordRequest(String email, String otp, String newPassword) {}

    @PostMapping("/send-otp")
    public ResponseEntity<?> sendVerificationOtp(@RequestBody EmailRequest req) {
        if (req.email() == null || req.email().isBlank()) {
            return ResponseEntity.badRequest().body("Email address is required.");
        }
        String emailKey = req.email().trim().toLowerCase();
        String code = String.format("%06d", secureRandom.nextInt(1_000_000));
        otpStore.put(emailKey, new OtpEntry(code, Instant.now().plusSeconds(600)));
        emailService.sendEmail(
                emailKey,
                null,
                "AV Overseas — Your Verification Code",
                "<p>Your AV Overseas verification code is: <strong style=\"font-size:18px;letter-spacing:3px;\">" + code + "</strong></p><p>This code expires in 10 minutes.</p>"
        );
        return ResponseEntity.ok(Map.of("message", "Verification code sent to " + emailKey));
    }

    @PostMapping("/verify-otp")
    public ResponseEntity<?> verifyOtp(@RequestBody VerifyOtpRequest req) {
        if (req.email() == null || req.otp() == null) {
            return ResponseEntity.badRequest().body("Email and OTP are required.");
        }
        OtpEntry entry = otpStore.get(req.email().trim().toLowerCase());
        if (entry == null || Instant.now().isAfter(entry.expiresAt()) || !entry.code().equals(req.otp().trim())) {
            return ResponseEntity.badRequest().body("Invalid or expired verification code.");
        }
        return ResponseEntity.ok(Map.of("verified", true));
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@RequestBody EmailRequest req) {
        if (req.email() == null || req.email().isBlank()) {
            return ResponseEntity.badRequest().body("Email address is required.");
        }
        String emailKey = req.email().trim().toLowerCase();
        if (!userRepository.existsByEmail(emailKey)) {
            return ResponseEntity.badRequest().body("No account found with that email address.");
        }
        String code = String.format("%06d", secureRandom.nextInt(1_000_000));
        otpStore.put("reset:" + emailKey, new OtpEntry(code, Instant.now().plusSeconds(600)));
        emailService.sendEmail(
                emailKey,
                null,
                "AV Overseas — Password Reset Code",
                "<p>Use this code to reset your AV Overseas password: <strong style=\"font-size:18px;letter-spacing:3px;\">" + code + "</strong></p><p>This code expires in 10 minutes.</p>"
        );
        return ResponseEntity.ok(Map.of("message", "Password reset code sent to " + emailKey));
    }

    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@RequestBody ResetPasswordRequest req) {
        if (req.email() == null || req.otp() == null || req.newPassword() == null || req.newPassword().length() < 6) {
            return ResponseEntity.badRequest().body("Valid email, OTP, and password (min 6 characters) are required.");
        }
        String emailKey = req.email().trim().toLowerCase();
        OtpEntry entry = otpStore.get("reset:" + emailKey);
        if (entry == null || Instant.now().isAfter(entry.expiresAt()) || !entry.code().equals(req.otp().trim())) {
            return ResponseEntity.badRequest().body("Invalid or expired reset code.");
        }
        User user = userRepository.findByEmail(emailKey)
                .orElseThrow(() -> new RuntimeException("User not found"));
        user.setPasswordHash(passwordEncoder.encode(req.newPassword()));
        userRepository.save(user);
        otpStore.remove("reset:" + emailKey);
        return ResponseEntity.ok(Map.of("message", "Password reset successful. Please sign in."));
    }

    @PostMapping("/register")
    public ResponseEntity<?> registerUser(@Valid @RequestBody RegisterRequest registerRequest) {
        if (userRepository.existsByEmail(registerRequest.email())) {
            return ResponseEntity.badRequest().body("Email address already in use.");
        }

        UserRole role;
        try {
            role = UserRole.valueOf(registerRequest.role().toUpperCase());
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body("Invalid role specified.");
        }
        if (role == UserRole.ADMIN) {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            boolean isAdmin = auth != null && auth.getAuthorities().stream()
                    .anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));
            if (!isAdmin) {
                return ResponseEntity.status(403).body("Public registration for Admin role is not allowed.");
            }
        }

        if (role == UserRole.ADMIN) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Admin accounts cannot be self-registered.");
        }

        User user = User.builder()
                .name(registerRequest.name())
                .email(registerRequest.email())
                .passwordHash(passwordEncoder.encode(registerRequest.password()))
                .role(role)
                .createdAt(Instant.now())
                .build();

        userRepository.save(user);
        emailService.sendRegistrationSuccessEmail(user.getEmail(), user.getName(), user.getRole().name());
        return ResponseEntity.ok("User registered successfully");
    }

    @PostMapping("/login")
    public ResponseEntity<?> authenticateUser(@Valid @RequestBody LoginRequest loginRequest) {
        User user = userRepository.findByEmail(loginRequest.email())
                .orElseThrow(() -> new RuntimeException("User not found with email: " + loginRequest.email()));

        if (Boolean.FALSE.equals(user.getActive())) {
            return ResponseEntity.status(403).body("Your account is inactive. Please contact support.");
        }

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        loginRequest.email(),
                        loginRequest.password()
                )
        );

        SecurityContextHolder.getContext().setAuthentication(authentication);

        String jwt = tokenProvider.generateToken(user.getEmail(), user.getRole().name(), user.getId().toString(), user.getName());
        return ResponseEntity.ok(new AuthResponse(
                jwt,
                user.getId().toString(),
                user.getName(),
                user.getEmail(),
                user.getRole().name()
        ));
    }
}
