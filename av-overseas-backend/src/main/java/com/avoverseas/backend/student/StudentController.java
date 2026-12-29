package com.avoverseas.backend.student;

import com.avoverseas.backend.assignment.Assignment;
import com.avoverseas.backend.assignment.AssignmentRepository;
import com.avoverseas.backend.assignment.AssignmentStatus;
import com.avoverseas.backend.audit.AssignmentActivity;
import com.avoverseas.backend.audit.AssignmentActivityRepository;
import com.avoverseas.backend.chat.ChatMessageRepository;
import com.avoverseas.backend.meeting.Meeting;
import com.avoverseas.backend.meeting.MeetingRepository;
import com.avoverseas.backend.meeting.MeetingStatus;
import com.avoverseas.backend.user.User;
import com.avoverseas.backend.user.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/v1/student")
@PreAuthorize("hasRole('STUDENT')")
public class StudentController {

    @Autowired
    private AssignmentRepository assignmentRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private MeetingRepository meetingRepository;

    @Autowired
    private AssignmentActivityRepository activityRepository;

    @Autowired
    private ChatMessageRepository chatMessageRepository;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Autowired
    private PasswordEncoder passwordEncoder;

    private User getStudentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email).orElse(null);
    }

    private boolean isCompleted(Assignment a) {
        return a.getStatus() == AssignmentStatus.COMPLETED
                || a.getStatus() == AssignmentStatus.DELIVERED
                || a.getStatus() == AssignmentStatus.CLOSED;
    }

    @GetMapping("/dashboard/summary")
    public ResponseEntity<?> getStudentDashboardSummary() {
        User student = getStudentUser();
        if (student == null) {
            return ResponseEntity.status(401).body(Map.of("error", "Student authentication required"));
        }

        UUID studentId = student.getId();
        Instant now = Instant.now();
        Instant dueSoonThreshold = now.plusSeconds(48L * 3600L);

        Map<UUID, User> userMap = userRepository.findAll().stream()
                .collect(Collectors.toMap(User::getId, u -> u, (a, b) -> a));

        List<Assignment> myAssignments = assignmentRepository.findAll().stream()
                .filter(a -> studentId.equals(a.getStudentId()))
                .sorted(Comparator.comparing(Assignment::getDeadline, Comparator.nullsLast(Comparator.naturalOrder())))
                .collect(Collectors.toList());

        long totalAssignments = myAssignments.size();
        long completed = myAssignments.stream().filter(this::isCompleted).count();
        long inProgress = totalAssignments - completed;

        Optional<Meeting> nextMeetingOpt = meetingRepository.findAll().stream()
                .filter(m -> studentId.equals(m.getStudentId()))
                .filter(m -> m.getStatus() == MeetingStatus.SCHEDULED || m.getStatus() == MeetingStatus.UPCOMING)
                .filter(m -> m.getScheduledAt() != null && !m.getScheduledAt().isBefore(now))
                .min(Comparator.comparing(Meeting::getScheduledAt));

        Map<String, Object> upcomingMeeting = null;
        if (nextMeetingOpt.isPresent()) {
            Meeting m = nextMeetingOpt.get();
            User ex = m.getExpertId() != null ? userMap.get(m.getExpertId()) : null;
            upcomingMeeting = new LinkedHashMap<>();
            upcomingMeeting.put("id", m.getId());
            upcomingMeeting.put("title", m.getTitle() != null ? m.getTitle() : m.getType().name().replace('_', ' '));
            upcomingMeeting.put("type", m.getType().name());
            upcomingMeeting.put("scheduledAt", m.getScheduledAt());
            upcomingMeeting.put("timezone", m.getTimezone());
            upcomingMeeting.put("expertName", ex != null ? ex.getName() : "—");
            upcomingMeeting.put("platform", m.getPlatform());
            upcomingMeeting.put("meetingLink", m.getMeetingLink());
            upcomingMeeting.put("studentConfirmed", m.getStudentConfirmed());
        }

        List<Map<String, Object>> alerts = new ArrayList<>();
        for (Assignment a : myAssignments) {
            if (!isCompleted(a) && a.getDeadline() != null && !a.getDeadline().isAfter(dueSoonThreshold)) {
                boolean overdue = a.getDeadline().isBefore(now);
                Map<String, Object> al = new LinkedHashMap<>();
                al.put("type", "DEADLINE");
                al.put("assignmentId", a.getId());
                al.put("title", a.getTitle());
                al.put("message", overdue ? "Assignment deadline has passed." : "Assignment deadline approaching within 48 hours.");
                alerts.add(al);
            }
        }
        if (upcomingMeeting != null && !Boolean.TRUE.equals(upcomingMeeting.get("studentConfirmed"))) {
            Map<String, Object> al = new LinkedHashMap<>();
            al.put("type", "MEETING");
            al.put("title", upcomingMeeting.get("title"));
            al.put("message", "Upcoming mentorship meeting is awaiting your confirmation.");
            alerts.add(al);
        }

        List<Map<String, Object>> recentAssignments = myAssignments.stream().map(a -> {
            User ex = a.getExpertId() != null ? userMap.get(a.getExpertId()) : null;
            List<AssignmentActivity> acts = activityRepository.findByAssignmentIdOrderByCreatedAtDesc(a.getId());
            String latestProgress = acts.isEmpty() ? null : acts.get(0).getDescription();

            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", a.getId());
            m.put("studentId", a.getStudentId());
            m.put("expertId", a.getExpertId());
            m.put("expertName", ex != null ? ex.getName() : "Not yet assigned");
            m.put("title", a.getTitle());
            m.put("subject", a.getSubject());
            m.put("universityName", a.getUniversityName());
            m.put("status", a.getStatus().name());
            m.put("deadline", a.getDeadline());
            m.put("latestProgress", latestProgress);
            return m;
        }).collect(Collectors.toList());

        Map<String, Object> counts = new LinkedHashMap<>();
        counts.put("totalAssignments", totalAssignments);
        counts.put("inProgress", inProgress);
        counts.put("completed", completed);

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("counts", counts);
        res.put("upcomingMeeting", upcomingMeeting);
        res.put("alerts", alerts);
        res.put("recentAssignments", recentAssignments);
        return ResponseEntity.ok(res);
    }

    private String toStudentStatusLabel(AssignmentStatus s) {
        if (s == null) return "Submitted";
        return switch (s) {
            case PENDING_PAYMENT, PAID -> "Submitted";
            case ASSIGNED, REQUIREMENT_MEETING, REQUIREMENT_CONFIRMED -> "Assigned";
            case IN_PROGRESS -> "In Progress";
            case ADMIN_REVIEW, REVISION_REQUIRED -> "Awaiting Review";
            case EXPLANATION_MEETING -> "Final Walkthrough";
            case COMPLETED, DELIVERED, CLOSED -> "Completed";
        };
    }

    @GetMapping("/assignments")
    public ResponseEntity<?> getStudentAssignments(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String status
    ) {
        User student = getStudentUser();
        if (student == null) {
            return ResponseEntity.status(401).body(Map.of("error", "Student authentication required"));
        }
        UUID studentId = student.getId();
        Map<UUID, User> userMap = userRepository.findAll().stream()
                .collect(Collectors.toMap(User::getId, u -> u, (a, b) -> a));

        List<Assignment> mine = assignmentRepository.findAll().stream()
                .filter(a -> studentId.equals(a.getStudentId()))
                .sorted(Comparator.comparing(Assignment::getDeadline, Comparator.nullsLast(Comparator.naturalOrder())))
                .collect(Collectors.toList());

        long total = mine.size();
        long completed = mine.stream().filter(this::isCompleted).count();
        long inProgress = total - completed;

        String q = search == null ? "" : search.trim().toLowerCase();
        List<Map<String, Object>> items = new ArrayList<>();
        int idx = 1;
        for (Assignment a : mine) {
            String refCode = "AV-" + String.format("%03d", idx++);
            User ex = a.getExpertId() != null ? userMap.get(a.getExpertId()) : null;
            String expertName = ex != null ? ex.getName() : "Not yet assigned";
            String studentLabel = toStudentStatusLabel(a.getStatus());

            if (!q.isEmpty()) {
                boolean matches = (a.getTitle() != null && a.getTitle().toLowerCase().contains(q))
                        || (a.getSubject() != null && a.getSubject().toLowerCase().contains(q))
                        || (a.getUniversityName() != null && a.getUniversityName().toLowerCase().contains(q))
                        || expertName.toLowerCase().contains(q)
                        || refCode.toLowerCase().contains(q);
                if (!matches) continue;
            }
            if (status != null && !status.isBlank() && !"ALL".equalsIgnoreCase(status)) {
                if ("SUBMITTED".equalsIgnoreCase(status) && !"Submitted".equals(studentLabel)) continue;
                if ("ASSIGNED".equalsIgnoreCase(status) && !"Assigned".equals(studentLabel)) continue;
                if ("IN_PROGRESS".equalsIgnoreCase(status) && !"In Progress".equals(studentLabel)) continue;
                if ("AWAITING_REVIEW".equalsIgnoreCase(status) && !"Awaiting Review".equals(studentLabel)) continue;
                if ("COMPLETED".equalsIgnoreCase(status) && !"Completed".equals(studentLabel)) continue;
            }

            Map<String, Object> row = new LinkedHashMap<>();
            row.put("id", a.getId());
            row.put("referenceCode", refCode);
            row.put("studentId", a.getStudentId());
            row.put("expertId", a.getExpertId());
            row.put("expertName", expertName);
            row.put("subject", a.getSubject());
            row.put("title", a.getTitle());
            row.put("universityName", a.getUniversityName());
            row.put("status", a.getStatus().name());
            row.put("studentStatusLabel", studentLabel);
            row.put("deadline", a.getDeadline());
            row.put("updatedAt", a.getUpdatedAt());
            items.add(row);
        }

        Map<String, Object> counts = new LinkedHashMap<>();
        counts.put("total", total);
        counts.put("inProgress", inProgress);
        counts.put("completed", completed);

        return ResponseEntity.ok(Map.of("items", items, "counts", counts));
    }

    private boolean isLiveNow(Meeting m, Instant now) {
        if (m.getStatus() == MeetingStatus.LIVE) return true;
        if (m.getStatus() != MeetingStatus.SCHEDULED && m.getStatus() != MeetingStatus.UPCOMING) return false;
        if (m.getScheduledAt() == null) return false;
        int dur = m.getDurationMinutes() != null ? m.getDurationMinutes() : 45;
        return !now.isBefore(m.getScheduledAt()) && now.isBefore(m.getScheduledAt().plusSeconds(dur * 60L));
    }

    @GetMapping("/meetings")
    public ResponseEntity<?> getStudentMeetings(
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String status
    ) {
        User student = getStudentUser();
        if (student == null) {
            return ResponseEntity.status(401).body(Map.of("error", "Student authentication required"));
        }
        UUID studentId = student.getId();
        Instant now = Instant.now();

        Map<UUID, User> userMap = userRepository.findAll().stream()
                .collect(Collectors.toMap(User::getId, u -> u, (a, b) -> a));
        Map<UUID, Assignment> assignMap = assignmentRepository.findAll().stream()
                .filter(a -> studentId.equals(a.getStudentId()))
                .collect(Collectors.toMap(Assignment::getId, a -> a, (a, b) -> a));

        List<Meeting> mine = meetingRepository.findAll().stream()
                .filter(m -> studentId.equals(m.getStudentId()))
                .collect(Collectors.toList());

        long upcoming = mine.stream().filter(m -> (m.getStatus() == MeetingStatus.SCHEDULED || m.getStatus() == MeetingStatus.UPCOMING) && !isLiveNow(m, now)).count();
        long live = mine.stream().filter(m -> isLiveNow(m, now)).count();
        long completed = mine.stream().filter(m -> m.getStatus() == MeetingStatus.COMPLETED).count();
        long cancelledOrNoShow = mine.stream().filter(m -> m.getStatus() == MeetingStatus.CANCELLED || m.getStatus() == MeetingStatus.NO_SHOW).count();

        List<Map<String, Object>> enriched = mine.stream().map(m -> {
            User ex = m.getExpertId() != null ? userMap.get(m.getExpertId()) : null;
            Assignment a = m.getAssignmentId() != null ? assignMap.get(m.getAssignmentId()) : null;
            boolean isLive = isLiveNow(m, now);
            String eff = isLive ? "LIVE" : (m.getStatus() == MeetingStatus.UPCOMING ? "SCHEDULED" : m.getStatus().name());

            Map<String, Object> row = new LinkedHashMap<>();
            row.put("id", m.getId());
            row.put("title", m.getTitle() != null && !m.getTitle().isBlank() ? m.getTitle() : m.getType().name().replace('_', ' '));
            row.put("type", m.getType().name());
            row.put("assignmentTitle", a != null ? a.getTitle() : "—");
            row.put("expertName", ex != null ? ex.getName() : "—");
            row.put("scheduledAt", m.getScheduledAt());
            row.put("durationMinutes", m.getDurationMinutes() != null ? m.getDurationMinutes() : 45);
            row.put("platform", m.getPlatform() != null ? m.getPlatform() : "Google Meet");
            row.put("meetingLink", m.getMeetingLink());
            row.put("timezone", m.getTimezone());
            row.put("purpose", m.getPurpose());
            row.put("effectiveStatus", eff);
            row.put("isLive", isLive);
            row.put("studentConfirmed", m.getStudentConfirmed());
            row.put("attendanceStatus", m.getAttendanceStatus());
            row.put("discussionSummary", m.getDiscussionSummary());
            row.put("followUpActions", m.getFollowUpActions());
            row.put("cancellationReason", m.getCancellationReason());
            return row;
        }).filter(m -> {
            if (type != null && !type.isBlank() && !"ALL".equalsIgnoreCase(type)) {
                if (!type.equalsIgnoreCase(String.valueOf(m.get("type")))) return false;
            }
            if (status != null && !status.isBlank() && !"ALL".equalsIgnoreCase(status)) {
                if (!status.equalsIgnoreCase(String.valueOf(m.get("effectiveStatus")))) return false;
            }
            return true;
        }).sorted((a, b) -> {
            Instant ia = (Instant) a.get("scheduledAt");
            Instant ib = (Instant) b.get("scheduledAt");
            if (ia == null || ib == null) return 0;
            return ib.compareTo(ia);
        }).collect(Collectors.toList());

        List<Map<String, Object>> upcomingAndLive = enriched.stream()
                .filter(m -> "SCHEDULED".equals(m.get("effectiveStatus")) || "LIVE".equals(m.get("effectiveStatus")))
                .collect(Collectors.toList());
        List<Map<String, Object>> history = enriched.stream()
                .filter(m -> !"SCHEDULED".equals(m.get("effectiveStatus")) && !"LIVE".equals(m.get("effectiveStatus")))
                .collect(Collectors.toList());

        Map<String, Object> counts = new LinkedHashMap<>();
        counts.put("upcoming", upcoming);
        counts.put("live", live);
        counts.put("completed", completed);
        counts.put("cancelledOrNoShow", cancelledOrNoShow);

        return ResponseEntity.ok(Map.of(
                "upcomingAndLive", upcomingAndLive,
                "history", history,
                "counts", counts
        ));
    }

    @PutMapping("/meetings/{id}/confirm")
    public ResponseEntity<?> confirmStudentMeeting(@PathVariable UUID id) {
        User student = getStudentUser();
        if (student == null) {
            return ResponseEntity.status(401).body(Map.of("error", "Student authentication required"));
        }
        Meeting m = meetingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Meeting not found"));
        if (!student.getId().equals(m.getStudentId())) {
            return ResponseEntity.status(403).body(Map.of("error", "Forbidden"));
        }
        m.setStudentConfirmed(true);
        m.setUpdatedAt(Instant.now());
        meetingRepository.save(m);
        return ResponseEntity.ok(Map.of("studentConfirmed", true));
    }

    @GetMapping("/conversations")
    public ResponseEntity<?> getStudentConversations() {
        User student = getStudentUser();
        if (student == null) {
            return ResponseEntity.status(401).body(Map.of("error", "Student authentication required"));
        }
        UUID studentId = student.getId();
        Map<UUID, User> userMap = userRepository.findAll().stream()
                .collect(Collectors.toMap(User::getId, u -> u, (a, b) -> a));

        List<Assignment> mine = assignmentRepository.findAll().stream()
                .filter(a -> studentId.equals(a.getStudentId()))
                .collect(Collectors.toList());

        long totalUnread = 0;
        List<Map<String, Object>> items = new ArrayList<>();
        for (Assignment a : mine) {
            var msgs = chatMessageRepository.findByAssignmentIdOrderByCreatedAtAsc(a.getId());
            long unread = msgs.stream()
                    .filter(m -> !Boolean.TRUE.equals(m.getIsRead()) && studentId.equals(m.getReceiverId()))
                    .count();
            totalUnread += unread;
            Instant lastActivity = msgs.isEmpty() ? null : msgs.get(msgs.size() - 1).getCreatedAt();
            String lastPreview = msgs.isEmpty() ? null : msgs.get(msgs.size() - 1).getMessageText();
            if (lastPreview != null && lastPreview.length() > 64) {
                lastPreview = lastPreview.substring(0, 61) + "...";
            }

            User ex = a.getExpertId() != null ? userMap.get(a.getExpertId()) : null;
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("id", a.getId());
            row.put("studentId", a.getStudentId());
            row.put("expertId", a.getExpertId());
            row.put("expertName", ex != null ? ex.getName() : "Not yet assigned");
            row.put("subject", a.getSubject());
            row.put("title", a.getTitle());
            row.put("universityName", a.getUniversityName());
            row.put("status", a.getStatus().name());
            row.put("assignmentStatusLabel", toStudentStatusLabel(a.getStatus()));
            row.put("deadline", a.getDeadline());
            row.put("unreadCount", unread);
            row.put("lastActivity", lastActivity);
            row.put("lastMessagePreview", lastPreview);
            items.add(row);
        }

        items.sort((a, b) -> {
            Instant la = (Instant) a.get("lastActivity");
            Instant lb = (Instant) b.get("lastActivity");
            if (la != null && lb != null) return lb.compareTo(la);
            if (la != null) return -1;
            if (lb != null) return 1;
            Instant da = (Instant) a.get("deadline");
            Instant db = (Instant) b.get("deadline");
            if (da != null && db != null) return da.compareTo(db);
            return 0;
        });

        return ResponseEntity.ok(Map.of("items", items, "totalUnread", totalUnread));
    }

    private void ensureStudentProfileTable() {
        jdbcTemplate.execute("CREATE TABLE IF NOT EXISTS student_profiles (user_id VARCHAR(64) PRIMARY KEY, phone_number VARCHAR(40), country VARCHAR(80), institution VARCHAR(160), current_degree VARCHAR(120), graduation_year VARCHAR(16), intended_degree VARCHAR(120), academic_interests TEXT, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)");
    }

    private Map<String, Object> buildStudentProfileResponse(User student) {
        ensureStudentProfileTable();
        Map<String, Object> res = new LinkedHashMap<>();
        res.put("id", student.getId());
        res.put("name", student.getName());
        res.put("email", student.getEmail());
        res.put("role", student.getRole().name());
        res.put("active", student.getActive());
        res.put("createdAt", student.getCreatedAt());

        var rows = jdbcTemplate.queryForList(
                "SELECT phone_number, country, institution, current_degree, graduation_year, intended_degree, academic_interests FROM student_profiles WHERE user_id = ?",
                student.getId().toString()
        );
        if (!rows.isEmpty()) {
            var r = rows.get(0);
            res.put("phoneNumber", r.get("phone_number"));
            res.put("country", r.get("country"));
            res.put("institution", r.get("institution"));
            res.put("currentDegree", r.get("current_degree"));
            res.put("graduationYear", r.get("graduation_year"));
            res.put("intendedDegree", r.get("intended_degree"));
            res.put("academicInterests", r.get("academic_interests"));
        } else {
            res.put("phoneNumber", "");
            res.put("country", "");
            res.put("institution", "");
            res.put("currentDegree", "");
            res.put("graduationYear", "");
            res.put("intendedDegree", "");
            res.put("academicInterests", "");
        }
        return res;
    }

    @GetMapping("/profile")
    public ResponseEntity<?> getStudentProfile() {
        User student = getStudentUser();
        if (student == null) return ResponseEntity.status(401).body(Map.of("error", "Student authentication required"));
        return ResponseEntity.ok(buildStudentProfileResponse(student));
    }

    @PutMapping("/profile")
    public ResponseEntity<?> updateStudentProfile(@RequestBody Map<String, Object> body) {
        User student = getStudentUser();
        if (student == null) return ResponseEntity.status(401).body(Map.of("error", "Student authentication required"));

        if (body.get("name") != null && !body.get("name").toString().isBlank()) {
            student.setName(body.get("name").toString().trim());
            userRepository.save(student);
        }

        ensureStudentProfileTable();
        String phone = body.get("phoneNumber") != null ? body.get("phoneNumber").toString().trim() : "";
        String country = body.get("country") != null ? body.get("country").toString().trim() : "";
        String institution = body.get("institution") != null ? body.get("institution").toString().trim() : "";
        String currentDegree = body.get("currentDegree") != null ? body.get("currentDegree").toString().trim() : "";
        String graduationYear = body.get("graduationYear") != null ? body.get("graduationYear").toString().trim() : "";
        String intendedDegree = body.get("intendedDegree") != null ? body.get("intendedDegree").toString().trim() : "";
        String interests = body.get("academicInterests") != null ? body.get("academicInterests").toString().trim() : "";

        jdbcTemplate.update(
                "INSERT INTO student_profiles (user_id, phone_number, country, institution, current_degree, graduation_year, intended_degree, academic_interests, updated_at) " +
                        "VALUES (?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP) " +
                        "ON DUPLICATE KEY UPDATE phone_number = VALUES(phone_number), country = VALUES(country), institution = VALUES(institution), " +
                        "current_degree = VALUES(current_degree), graduation_year = VALUES(graduation_year), intended_degree = VALUES(intended_degree), " +
                        "academic_interests = VALUES(academic_interests), updated_at = CURRENT_TIMESTAMP",
                student.getId().toString(), phone, country, institution, currentDegree, graduationYear, intendedDegree, interests
        );

        return ResponseEntity.ok(buildStudentProfileResponse(student));
    }

    @PutMapping("/profile/password")
    public ResponseEntity<?> changeStudentPassword(@RequestBody Map<String, String> body) {
        User student = getStudentUser();
        if (student == null) return ResponseEntity.status(401).body(Map.of("error", "Student authentication required"));

        String currentPassword = body.get("currentPassword") != null ? body.get("currentPassword") : "";
        String newPassword = body.get("newPassword") != null ? body.get("newPassword") : "";

        if (!passwordEncoder.matches(currentPassword, student.getPasswordHash())) {
            return ResponseEntity.badRequest().body(Map.of("error", "Current password is incorrect."));
        }
        if (newPassword.length() < 6) {
            return ResponseEntity.badRequest().body(Map.of("error", "New password must be at least 6 characters."));
        }
        student.setPasswordHash(passwordEncoder.encode(newPassword));
        userRepository.save(student);
        return ResponseEntity.ok(Map.of("message", "Password updated successfully."));
    }

    private void ensurePreferencesTable() {
        jdbcTemplate.execute("CREATE TABLE IF NOT EXISTS user_notification_preferences (user_id VARCHAR(64) PRIMARY KEY, timezone VARCHAR(64) DEFAULT 'Asia/Kolkata', preferred_language VARCHAR(16) DEFAULT 'en', email_assignment_updates BOOLEAN DEFAULT TRUE, email_expert_assignment BOOLEAN DEFAULT TRUE, email_meeting_reminders BOOLEAN DEFAULT TRUE, email_message_alerts BOOLEAN DEFAULT TRUE, email_deadline_reminders BOOLEAN DEFAULT TRUE, in_app_assignment_updates BOOLEAN DEFAULT TRUE, in_app_messages BOOLEAN DEFAULT TRUE, in_app_meeting_reminders BOOLEAN DEFAULT TRUE, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)");
    }

    @GetMapping("/settings")
    public ResponseEntity<?> getStudentSettings() {
        User student = getStudentUser();
        if (student == null) return ResponseEntity.status(401).body(Map.of("error", "Student authentication required"));
        ensurePreferencesTable();

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("timezone", "Asia/Kolkata");
        res.put("preferredLanguage", "en");
        res.put("emailAssignmentUpdates", true);
        res.put("emailExpertAssignment", true);
        res.put("emailMeetingReminders", true);
        res.put("emailMessageAlerts", true);
        res.put("emailDeadlineReminders", true);
        res.put("inAppAssignmentUpdates", true);
        res.put("inAppMessages", true);
        res.put("inAppMeetingReminders", true);

        var rows = jdbcTemplate.queryForList(
                "SELECT timezone, preferred_language, email_assignment_updates, email_expert_assignment, email_meeting_reminders, email_message_alerts, email_deadline_reminders, in_app_assignment_updates, in_app_messages, in_app_meeting_reminders FROM user_notification_preferences WHERE user_id = ?",
                student.getId().toString()
        );
        if (!rows.isEmpty()) {
            var r = rows.get(0);
            if (r.get("timezone") != null) res.put("timezone", r.get("timezone"));
            if (r.get("preferred_language") != null) res.put("preferredLanguage", r.get("preferred_language"));
            if (r.get("email_assignment_updates") != null) res.put("emailAssignmentUpdates", r.get("email_assignment_updates"));
            if (r.get("email_expert_assignment") != null) res.put("emailExpertAssignment", r.get("email_expert_assignment"));
            if (r.get("email_meeting_reminders") != null) res.put("emailMeetingReminders", r.get("email_meeting_reminders"));
            if (r.get("email_message_alerts") != null) res.put("emailMessageAlerts", r.get("email_message_alerts"));
            if (r.get("email_deadline_reminders") != null) res.put("emailDeadlineReminders", r.get("email_deadline_reminders"));
            if (r.get("in_app_assignment_updates") != null) res.put("inAppAssignmentUpdates", r.get("in_app_assignment_updates"));
            if (r.get("in_app_messages") != null) res.put("inAppMessages", r.get("in_app_messages"));
            if (r.get("in_app_meeting_reminders") != null) res.put("inAppMeetingReminders", r.get("in_app_meeting_reminders"));
        }
        return ResponseEntity.ok(res);
    }

    @PutMapping("/settings")
    public ResponseEntity<?> updateStudentSettings(@RequestBody Map<String, Object> body) {
        User student = getStudentUser();
        if (student == null) return ResponseEntity.status(401).body(Map.of("error", "Student authentication required"));
        ensurePreferencesTable();

        String timezone = body.get("timezone") != null ? body.get("timezone").toString().trim() : "Asia/Kolkata";
        String lang = body.get("preferredLanguage") != null ? body.get("preferredLanguage").toString().trim() : "en";
        boolean eAssign = !Boolean.FALSE.equals(body.get("emailAssignmentUpdates"));
        boolean eExpert = !Boolean.FALSE.equals(body.get("emailExpertAssignment"));
        boolean eMeet = !Boolean.FALSE.equals(body.get("emailMeetingReminders"));
        boolean eMsg = !Boolean.FALSE.equals(body.get("emailMessageAlerts"));
        boolean eDeadline = !Boolean.FALSE.equals(body.get("emailDeadlineReminders"));
        boolean iAssign = !Boolean.FALSE.equals(body.get("inAppAssignmentUpdates"));
        boolean iMsg = !Boolean.FALSE.equals(body.get("inAppMessages"));
        boolean iMeet = !Boolean.FALSE.equals(body.get("inAppMeetingReminders"));

        jdbcTemplate.update(
                "INSERT INTO user_notification_preferences (user_id, timezone, preferred_language, email_assignment_updates, email_expert_assignment, email_meeting_reminders, email_message_alerts, email_deadline_reminders, in_app_assignment_updates, in_app_messages, in_app_meeting_reminders, updated_at) " +
                        "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP) " +
                        "ON DUPLICATE KEY UPDATE timezone = VALUES(timezone), preferred_language = VALUES(preferred_language), " +
                        "email_assignment_updates = VALUES(email_assignment_updates), email_expert_assignment = VALUES(email_expert_assignment), " +
                        "email_meeting_reminders = VALUES(email_meeting_reminders), email_message_alerts = VALUES(email_message_alerts), " +
                        "email_deadline_reminders = VALUES(email_deadline_reminders), in_app_assignment_updates = VALUES(in_app_assignment_updates), " +
                        "in_app_messages = VALUES(in_app_messages), in_app_meeting_reminders = VALUES(in_app_meeting_reminders), updated_at = CURRENT_TIMESTAMP",
                student.getId().toString(), timezone, lang, eAssign, eExpert, eMeet, eMsg, eDeadline, iAssign, iMsg, iMeet
        );

        return ResponseEntity.ok(Map.of("message", "Preferences saved."));
    }
}
