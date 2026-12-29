package com.avoverseas.backend.user;

import com.avoverseas.backend.assignment.Assignment;
import com.avoverseas.backend.assignment.AssignmentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/v1/users")
public class UserController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AssignmentRepository assignmentRepository;

    public record StudentDTO(
            String id,
            String name,
            String email,
            Instant createdAt,
            int totalOrders,
            int activeOrders,
            Boolean active) {
    }

    public record ExpertDTO(
            String id,
            String name,
            String email,
            Instant createdAt,
            int assignedOrders,
            Boolean active) {
    }

    @GetMapping("/students")
    @PreAuthorize("hasAnyRole('ADMIN', 'EXPERT')")
    public ResponseEntity<List<StudentDTO>> getStudents() {
        List<User> students = userRepository.findAll().stream()
                .filter(u -> u.getRole() == UserRole.STUDENT)
                .sorted((a, b) -> {
                    if (a.getCreatedAt() == null)
                        return 1;
                    if (b.getCreatedAt() == null)
                        return -1;
                    return b.getCreatedAt().compareTo(a.getCreatedAt());
                })
                .collect(Collectors.toList());

        List<Assignment> allAssignments = assignmentRepository.findAll();

        List<StudentDTO> dtos = students.stream().map(s -> {
            List<Assignment> userAssignments = allAssignments.stream()
                    .filter(a -> a.getStudentId() != null && a.getStudentId().equals(s.getId()))
                    .collect(Collectors.toList());
            int total = userAssignments.size();
            int active = (int) userAssignments.stream()
                    .filter(a -> a.getStatus() != null
                            && !List.of("CLOSED", "COMPLETED").contains(a.getStatus().name()))
                    .count();
            return new StudentDTO(
                    s.getId().toString(),
                    s.getName(),
                    s.getEmail(),
                    s.getCreatedAt() != null ? s.getCreatedAt() : Instant.now(),
                    total,
                    active,
                    s.getActive());
        }).collect(Collectors.toList());

        return ResponseEntity.ok(dtos);
    }

    @PutMapping("/students/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> updateStudent(@PathVariable java.util.UUID id,
            @RequestBody java.util.Map<String, String> body) {
        User student = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Student not found"));
        if (body.containsKey("name") && body.get("name") != null && !body.get("name").isBlank()) {
            student.setName(body.get("name").trim());
        }
        if (body.containsKey("email") && body.get("email") != null && !body.get("email").isBlank()) {
            student.setEmail(body.get("email").trim());
        }
        userRepository.save(student);
        return ResponseEntity.ok(java.util.Map.of("message", "Student updated"));
    }

    @PutMapping("/students/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> toggleStudentStatus(@PathVariable java.util.UUID id,
            @RequestBody java.util.Map<String, Boolean> body) {
        User student = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Student not found"));
        Boolean active = body.get("active");
        student.setActive(active != null ? active : !student.getActive());
        userRepository.save(student);
        return ResponseEntity.ok(java.util.Map.of("active", student.getActive()));
    }

    @DeleteMapping("/students/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteStudent(@PathVariable java.util.UUID id) {
        if (!userRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        userRepository.deleteById(id);
        return ResponseEntity.ok(java.util.Map.of("message", "Student deleted"));
    }

    @GetMapping("/experts")
    @PreAuthorize("hasAnyRole('ADMIN', 'EXPERT', 'STUDENT')")
    public ResponseEntity<List<ExpertDTO>> getExperts() {
        List<User> experts = userRepository.findAll().stream()
                .filter(u -> u.getRole() == UserRole.EXPERT)
                .sorted((a, b) -> {
                    if (a.getCreatedAt() == null)
                        return 1;
                    if (b.getCreatedAt() == null)
                        return -1;
                    return b.getCreatedAt().compareTo(a.getCreatedAt());
                })
                .collect(Collectors.toList());

        List<Assignment> allAssignments = assignmentRepository.findAll();

        List<ExpertDTO> dtos = experts.stream().map(u -> {
            int assigned = (int) allAssignments.stream()
                    .filter(a -> a.getExpertId() != null && a.getExpertId().equals(u.getId()))
                    .count();
            return new ExpertDTO(
                    u.getId().toString(),
                    u.getName(),
                    u.getEmail(),
                    u.getCreatedAt() != null ? u.getCreatedAt() : Instant.now(),
                    assigned,
                    u.getActive());
        }).collect(Collectors.toList());

        return ResponseEntity.ok(dtos);
    }
}
