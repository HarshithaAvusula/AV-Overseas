package com.avoverseas.backend.admin;

import com.avoverseas.backend.assignment.Assignment;
import com.avoverseas.backend.assignment.AssignmentFile;
import com.avoverseas.backend.assignment.AssignmentFileRepository;
import com.avoverseas.backend.assignment.AssignmentRepository;
import com.avoverseas.backend.assignment.AssignmentStatus;
import com.avoverseas.backend.audit.AssignmentActivity;
import com.avoverseas.backend.audit.AssignmentActivityRepository;
import com.avoverseas.backend.chat.ChatMessage;
import com.avoverseas.backend.chat.ChatMessageRepository;
import com.avoverseas.backend.meeting.Meeting;
import com.avoverseas.backend.meeting.MeetingRepository;
import com.avoverseas.backend.meeting.MeetingStatus;
import com.avoverseas.backend.meeting.MeetingType;
import com.avoverseas.backend.user.User;
import com.avoverseas.backend.user.UserRepository;
import com.avoverseas.backend.user.UserRole;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/v1/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    @Autowired
    private AssignmentRepository assignmentRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private MeetingRepository meetingRepository;

    @Autowired
    private AssignmentActivityRepository activityRepository;

    @Autowired
    private AssignmentFileRepository assignmentFileRepository;

    @Autowired
    private ChatMessageRepository chatMessageRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    private User getAdminUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email).orElse(null);
    }

    @GetMapping("/dashboard/summary")
    public ResponseEntity<Map<String, Object>> getDashboardSummary() {
        List<Assignment> assignments = assignmentRepository.findAll();
        List<User> users = userRepository.findAll();
        List<Meeting> meetings = meetingRepository.findAll();
        Instant now = Instant.now();
        ZoneId zone = ZoneId.of("Asia/Kolkata");
        LocalDate today = LocalDate.now(zone);

        long totalAssignments = assignments.size();
        long pendingRequests = assignments.stream()
                .filter(a -> a.getStatus() == AssignmentStatus.PENDING_PAYMENT || a.getStatus() == AssignmentStatus.PAID)
                .count();
        long unassignedCases = assignments.stream()
                .filter(a -> a.getExpertId() == null)
                .count();
        long registeredStudents = users.stream().filter(u -> u.getRole() == UserRole.STUDENT).count();
        long registeredExperts = users.stream().filter(u -> u.getRole() == UserRole.EXPERT).count();
        long completedAssignments = assignments.stream()
                .filter(a -> a.getStatus() == AssignmentStatus.COMPLETED || a.getStatus() == AssignmentStatus.CLOSED)
                .count();
        long overdueAssignments = assignments.stream()
                .filter(a -> a.getDeadline() != null && a.getDeadline().isBefore(now)
                        && a.getStatus() != AssignmentStatus.COMPLETED && a.getStatus() != AssignmentStatus.CLOSED)
                .count();
        long meetingsToday = meetings.stream()
                .filter(m -> m.getScheduledAt() != null
                        && m.getScheduledAt().atZone(zone).toLocalDate().equals(today))
                .count();

        Map<String, Object> summary = new LinkedHashMap<>();
        summary.put("totalAssignments", totalAssignments);
        summary.put("pendingRequests", pendingRequests);
        summary.put("unassignedCases", unassignedCases);
        summary.put("registeredStudents", registeredStudents);
        summary.put("registeredExperts", registeredExperts);
        summary.put("completedAssignments", completedAssignments);
        summary.put("overdueAssignments", overdueAssignments);
        summary.put("meetingsToday", meetingsToday);
        return ResponseEntity.ok(summary);
    }

    @GetMapping("/dashboard/analytics")
    public ResponseEntity<Map<String, Object>> getDashboardAnalytics() {
        List<Assignment> assignments = assignmentRepository.findAll();
        List<User> experts = userRepository.findAll().stream()
                .filter(u -> u.getRole() == UserRole.EXPERT)
                .toList();

        long pending = assignments.stream()
                .filter(a -> a.getStatus() == AssignmentStatus.PENDING_PAYMENT || a.getStatus() == AssignmentStatus.PAID)
                .count();
        long assigned = assignments.stream()
                .filter(a -> a.getStatus() == AssignmentStatus.ASSIGNED || a.getStatus() == AssignmentStatus.REQUIREMENT_MEETING || a.getStatus() == AssignmentStatus.REQUIREMENT_CONFIRMED)
                .count();
        long inProgress = assignments.stream()
                .filter(a -> a.getStatus() == AssignmentStatus.IN_PROGRESS || a.getStatus() == AssignmentStatus.ADMIN_REVIEW || a.getStatus() == AssignmentStatus.EXPLANATION_MEETING)
                .count();
        long completed = assignments.stream()
                .filter(a -> a.getStatus() == AssignmentStatus.COMPLETED || a.getStatus() == AssignmentStatus.DELIVERED || a.getStatus() == AssignmentStatus.CLOSED)
                .count();

        List<Map<String, Object>> statusDistribution = List.of(
                Map.of("label", "Submitted / Pending", "count", pending, "color", "#E9A23B"),
                Map.of("label", "Assigned", "count", assigned, "color", "#315EDE"),
                Map.of("label", "In Progress / Review", "count", inProgress, "color", "#6366F1"),
                Map.of("label", "Completed", "count", completed, "color", "#16A36A")
        );

        List<Map<String, Object>> expertWorkload = experts.stream().map(exp -> {
            long activeCount = assignments.stream()
                    .filter(a -> exp.getId().equals(a.getExpertId())
                            && a.getStatus() != AssignmentStatus.COMPLETED && a.getStatus() != AssignmentStatus.CLOSED)
                    .count();
            long doneCount = assignments.stream()
                    .filter(a -> exp.getId().equals(a.getExpertId())
                            && (a.getStatus() == AssignmentStatus.COMPLETED || a.getStatus() == AssignmentStatus.CLOSED))
                    .count();
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("expertId", exp.getId().toString());
            m.put("name", exp.getName());
            m.put("active", activeCount);
            m.put("completed", doneCount);
            return m;
        }).collect(Collectors.toList());

        Map<String, Object> analytics = new LinkedHashMap<>();
        analytics.put("statusDistribution", statusDistribution);
        analytics.put("expertWorkload", expertWorkload);
        return ResponseEntity.ok(analytics);
    }

    @GetMapping("/activity")
    public ResponseEntity<List<Map<String, Object>>> getRecentActivity() {
        List<AssignmentActivity> recent = activityRepository.findTop20ByOrderByCreatedAtDesc();
        Map<UUID, String> userNames = userRepository.findAll().stream()
                .collect(Collectors.toMap(User::getId, User::getName, (a, b) -> a));
        Map<UUID, String> assignmentTitles = assignmentRepository.findAll().stream()
                .collect(Collectors.toMap(Assignment::getId, Assignment::getTitle, (a, b) -> a));

        List<Map<String, Object>> result = recent.stream().map(act -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", act.getId().toString());
            m.put("assignmentId", act.getAssignmentId().toString());
            m.put("assignmentTitle", assignmentTitles.getOrDefault(act.getAssignmentId(), "Assignment"));
            m.put("actorName", userNames.getOrDefault(act.getActorId(), "System"));
            m.put("action", act.getAction());
            m.put("description", act.getDescription());
            m.put("createdAt", act.getCreatedAt());
            return m;
        }).collect(Collectors.toList());
        return ResponseEntity.ok(result);
    }

    @PutMapping("/assignments/{id}/deadline")
    public ResponseEntity<?> rescheduleDeadline(@PathVariable UUID id, @RequestBody Map<String, String> body) {
        Assignment a = assignmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Assignment not found"));
        String deadlineStr = body.get("deadline");
        if (deadlineStr == null || deadlineStr.isBlank()) {
            return ResponseEntity.badRequest().body("Deadline is required");
        }
        Instant nextDeadline = Instant.parse(deadlineStr);
        a.setDeadline(nextDeadline);
        a.setUpdatedAt(Instant.now());
        assignmentRepository.save(a);

        User admin = getAdminUser();
        if (admin != null) {
            activityRepository.save(AssignmentActivity.builder()
                    .assignmentId(a.getId())
                    .actorId(admin.getId())
                    .action("DEADLINE_RESCHEDULED")
                    .oldStatus(a.getStatus().name())
                    .newStatus(a.getStatus().name())
                    .description("Admin rescheduled deadline to " + deadlineStr)
                    .createdAt(Instant.now())
                    .build());
        }
        return ResponseEntity.ok(a);
    }

    @PutMapping("/assignments/{id}/priority")
    public ResponseEntity<?> updatePriorityAndFlag(@PathVariable UUID id, @RequestBody Map<String, Object> body) {
        Assignment a = assignmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Assignment not found"));
        if (body.containsKey("priority") && body.get("priority") != null) {
            a.setPriority(body.get("priority").toString().toUpperCase());
        }
        if (body.containsKey("adminFlagged") && body.get("adminFlagged") instanceof Boolean flag) {
            a.setAdminFlagged(flag);
        }
        a.setUpdatedAt(Instant.now());
        assignmentRepository.save(a);

        User admin = getAdminUser();
        if (admin != null) {
            activityRepository.save(AssignmentActivity.builder()
                    .assignmentId(a.getId())
                    .actorId(admin.getId())
                    .action("PRIORITY_UPDATED")
                    .oldStatus(a.getStatus().name())
                    .newStatus(a.getStatus().name())
                    .description("Admin updated priority to " + a.getPriority() + (a.getAdminFlagged() ? " (Flagged for attention)" : ""))
                    .createdAt(Instant.now())
                    .build());
        }
        return ResponseEntity.ok(a);
    }

    private Map<UUID, String> buildReferenceCodeMap(List<Assignment> allAssignments) {
        List<Assignment> sorted = new ArrayList<>(allAssignments);
        sorted.sort(Comparator.comparing(Assignment::getCreatedAt, Comparator.nullsLast(Comparator.naturalOrder())));
        Map<UUID, String> codes = new HashMap<>();
        for (int i = 0; i < sorted.size(); i++) {
            codes.put(sorted.get(i).getId(), String.format("AV-%03d", i + 1));
        }
        return codes;
    }

    private Map<String, Object> toUserSummary(User u) {
        if (u == null) return null;
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", u.getId());
        m.put("name", u.getName());
        m.put("email", u.getEmail());
        m.put("role", u.getRole().name());
        return m;
    }

    private Map<String, Object> toEnrichedAssignment(Assignment a, Map<UUID, User> userMap, Map<UUID, String> refMap) {
        User student = a.getStudentId() != null ? userMap.get(a.getStudentId()) : null;
        User expert = a.getExpertId() != null ? userMap.get(a.getExpertId()) : null;
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", a.getId());
        m.put("referenceCode", refMap.getOrDefault(a.getId(), "AV-" + a.getId().toString().substring(0, 4).toUpperCase()));
        m.put("studentId", a.getStudentId());
        m.put("studentName", student != null ? student.getName() : "—");
        m.put("studentEmail", student != null ? student.getEmail() : "");
        m.put("expertId", a.getExpertId());
        m.put("expertName", expert != null ? expert.getName() : "Not yet assigned");
        m.put("expertEmail", expert != null ? expert.getEmail() : "");
        m.put("title", a.getTitle());
        m.put("subject", a.getSubject());
        m.put("universityName", a.getUniversityName());
        m.put("description", a.getDescription());
        m.put("instructions", a.getInstructions());
        m.put("deadline", a.getDeadline());
        m.put("wordCount", a.getWordCount());
        m.put("status", a.getStatus() != null ? a.getStatus().name() : "PENDING_PAYMENT");
        m.put("priority", a.getPriority());
        m.put("adminFlagged", a.getAdminFlagged());
        m.put("createdAt", a.getCreatedAt());
        m.put("updatedAt", a.getUpdatedAt());
        return m;
    }

    private boolean isCompletedOrClosed(Assignment a) {
        return a.getStatus() == AssignmentStatus.COMPLETED
                || a.getStatus() == AssignmentStatus.DELIVERED
                || a.getStatus() == AssignmentStatus.CLOSED;
    }

    private List<Assignment> filterAndSortAssignments(
            List<Assignment> allAssignments,
            Map<UUID, User> userMap,
            Map<UUID, String> refMap,
            String search,
            String status,
            String subject,
            String deadlineFilter,
            String expertFilter,
            String sortBy,
            String sortDir
    ) {
        Instant now = Instant.now();
        Instant dueSoonThreshold = now.plusSeconds(48L * 3600L);
        String q = search == null ? "" : search.trim().toLowerCase();

        List<Assignment> filtered = allAssignments.stream().filter(a -> {
            if (!q.isEmpty()) {
                User st = a.getStudentId() != null ? userMap.get(a.getStudentId()) : null;
                User ex = a.getExpertId() != null ? userMap.get(a.getExpertId()) : null;
                String ref = refMap.getOrDefault(a.getId(), "").toLowerCase();
                boolean matches = (a.getTitle() != null && a.getTitle().toLowerCase().contains(q))
                        || (a.getSubject() != null && a.getSubject().toLowerCase().contains(q))
                        || (a.getUniversityName() != null && a.getUniversityName().toLowerCase().contains(q))
                        || (st != null && st.getName().toLowerCase().contains(q))
                        || (ex != null && ex.getName().toLowerCase().contains(q))
                        || ref.contains(q)
                        || a.getId().toString().toLowerCase().contains(q);
                if (!matches) return false;
            }
            if (status != null && !status.isBlank() && !"ALL".equalsIgnoreCase(status)) {
                String stName = a.getStatus().name();
                if ("PENDING".equalsIgnoreCase(status)) {
                    if (a.getStatus() != AssignmentStatus.PENDING_PAYMENT && a.getStatus() != AssignmentStatus.PAID) return false;
                } else if ("COMPLETED".equalsIgnoreCase(status)) {
                    if (!isCompletedOrClosed(a)) return false;
                } else if (!stName.equalsIgnoreCase(status)) {
                    return false;
                }
            }
            if (subject != null && !subject.isBlank() && !"ALL".equalsIgnoreCase(subject)) {
                if (a.getSubject() == null || !a.getSubject().equalsIgnoreCase(subject)) return false;
            }
            if (expertFilter != null && !expertFilter.isBlank() && !"ALL".equalsIgnoreCase(expertFilter)) {
                if ("UNASSIGNED".equalsIgnoreCase(expertFilter) && a.getExpertId() != null) return false;
                if ("ASSIGNED".equalsIgnoreCase(expertFilter) && a.getExpertId() == null) return false;
            }
            if (deadlineFilter != null && !deadlineFilter.isBlank() && !"ALL".equalsIgnoreCase(deadlineFilter)) {
                boolean done = isCompletedOrClosed(a);
                Instant dl = a.getDeadline();
                if ("OVERDUE".equalsIgnoreCase(deadlineFilter)) {
                    if (done || dl == null || !dl.isBefore(now)) return false;
                } else if ("DUE_SOON".equalsIgnoreCase(deadlineFilter)) {
                    if (done || dl == null || dl.isBefore(now) || dl.isAfter(dueSoonThreshold)) return false;
                } else if ("UPCOMING".equalsIgnoreCase(deadlineFilter)) {
                    if (dl == null || dl.isBefore(now)) return false;
                }
            }
            return true;
        }).collect(Collectors.toList());

        Comparator<Assignment> comparator;
        String sortKey = sortBy == null ? "createdAt" : sortBy.toLowerCase();
        switch (sortKey) {
            case "student":
                comparator = Comparator.comparing(a -> {
                    User st = a.getStudentId() != null ? userMap.get(a.getStudentId()) : null;
                    return st != null ? st.getName().toLowerCase() : "";
                });
                break;
            case "deadline":
                comparator = Comparator.comparing(Assignment::getDeadline, Comparator.nullsLast(Comparator.naturalOrder()));
                break;
            case "status":
                comparator = Comparator.comparing(a -> a.getStatus().name());
                break;
            default:
                comparator = Comparator.comparing(Assignment::getCreatedAt, Comparator.nullsLast(Comparator.naturalOrder()));
                break;
        }
        if ("desc".equalsIgnoreCase(sortDir)) {
            comparator = comparator.reversed();
        }
        filtered.sort(comparator);
        return filtered;
    }

    @GetMapping("/assignments")
    public ResponseEntity<Map<String, Object>> getPaginatedAssignments(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String subject,
            @RequestParam(required = false) String deadlineFilter,
            @RequestParam(required = false) String expertFilter,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        List<Assignment> allAssignments = assignmentRepository.findAll();
        Map<UUID, User> userMap = userRepository.findAll().stream()
                .collect(Collectors.toMap(User::getId, u -> u, (a, b) -> a));
        Map<UUID, String> refMap = buildReferenceCodeMap(allAssignments);

        Instant now = Instant.now();
        Instant dueSoonThreshold = now.plusSeconds(48L * 3600L);
        long inProgressCount = allAssignments.stream()
                .filter(a -> a.getStatus() == AssignmentStatus.IN_PROGRESS || a.getStatus() == AssignmentStatus.ADMIN_REVIEW)
                .count();
        long assignedCount = allAssignments.stream()
                .filter(a -> a.getStatus() == AssignmentStatus.ASSIGNED || a.getStatus() == AssignmentStatus.REQUIREMENT_MEETING || a.getStatus() == AssignmentStatus.REQUIREMENT_CONFIRMED)
                .count();
        long completedCount = allAssignments.stream().filter(this::isCompletedOrClosed).count();
        long overdueCount = allAssignments.stream()
                .filter(a -> !isCompletedOrClosed(a) && a.getDeadline() != null && a.getDeadline().isBefore(now))
                .count();
        long dueSoonCount = allAssignments.stream()
                .filter(a -> !isCompletedOrClosed(a) && a.getDeadline() != null && !a.getDeadline().isBefore(now) && !a.getDeadline().isAfter(dueSoonThreshold))
                .count();

        List<Assignment> filtered = filterAndSortAssignments(
                allAssignments, userMap, refMap, search, status, subject, deadlineFilter, expertFilter, sortBy, sortDir
        );

        int safeSize = Math.max(1, Math.min(size, 100));
        int safePage = Math.max(0, page);
        int totalItems = filtered.size();
        int totalPages = Math.max(1, (int) Math.ceil((double) totalItems / safeSize));
        int fromIndex = Math.min(safePage * safeSize, totalItems);
        int toIndex = Math.min(fromIndex + safeSize, totalItems);

        List<Map<String, Object>> items = filtered.subList(fromIndex, toIndex).stream()
                .map(a -> toEnrichedAssignment(a, userMap, refMap))
                .collect(Collectors.toList());

        List<String> subjects = allAssignments.stream()
                .map(Assignment::getSubject)
                .filter(Objects::nonNull)
                .distinct()
                .sorted()
                .collect(Collectors.toList());

        Map<String, Object> counts = new LinkedHashMap<>();
        counts.put("total", allAssignments.size());
        counts.put("inProgress", inProgressCount);
        counts.put("assigned", assignedCount);
        counts.put("completed", completedCount);
        counts.put("overdue", overdueCount);
        counts.put("dueSoon", dueSoonCount);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("items", items);
        response.put("totalItems", totalItems);
        response.put("totalPages", totalPages);
        response.put("page", safePage);
        response.put("size", safeSize);
        response.put("counts", counts);
        response.put("subjects", subjects);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/assignments/{id}")
    public ResponseEntity<?> getAssignmentDetail(@PathVariable UUID id) {
        Assignment a = assignmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Assignment not found"));
        List<Assignment> allAssignments = assignmentRepository.findAll();
        Map<UUID, User> userMap = userRepository.findAll().stream()
                .collect(Collectors.toMap(User::getId, u -> u, (x, y) -> x));
        Map<UUID, String> refMap = buildReferenceCodeMap(allAssignments);

        List<AssignmentFile> files = assignmentFileRepository.findByAssignmentId(id);
        List<Meeting> meetings = meetingRepository.findByAssignmentId(id);
        List<ChatMessage> messages = chatMessageRepository.findByAssignmentIdOrderByCreatedAtAsc(id);
        List<AssignmentActivity> activities = activityRepository.findByAssignmentIdOrderByCreatedAtDesc(id);

        List<Map<String, Object>> enrichedFiles = files.stream().map(f -> {
            Map<String, Object> fm = new LinkedHashMap<>();
            fm.put("id", f.getId());
            fm.put("originalFileName", f.getOriginalFileName());
            fm.put("fileType", f.getFileType() != null ? f.getFileType().name() : "");
            fm.put("version", f.getVersion());
            fm.put("fileSize", f.getFileSize());
            fm.put("storageKey", f.getStorageKey());
            fm.put("createdAt", f.getCreatedAt());
            User uploader = f.getUploadedBy() != null ? userMap.get(f.getUploadedBy()) : null;
            fm.put("uploaderName", uploader != null ? uploader.getName() : "Platform User");
            return fm;
        }).collect(Collectors.toList());

        List<Map<String, Object>> enrichedActivities = activities.stream().map(act -> {
            Map<String, Object> am = new LinkedHashMap<>();
            am.put("id", act.getId());
            am.put("action", act.getAction());
            am.put("oldStatus", act.getOldStatus());
            am.put("newStatus", act.getNewStatus());
            am.put("description", act.getDescription());
            am.put("createdAt", act.getCreatedAt());
            User actor = act.getActorId() != null ? userMap.get(act.getActorId()) : null;
            am.put("actorName", actor != null ? actor.getName() : "System");
            am.put("actorRole", actor != null ? actor.getRole().name() : "SYSTEM");
            return am;
        }).collect(Collectors.toList());

        List<Map<String, Object>> enrichedMessages = messages.stream().map(msg -> {
            Map<String, Object> mm = new LinkedHashMap<>();
            mm.put("id", msg.getId());
            mm.put("senderId", msg.getSenderId());
            User sender = msg.getSenderId() != null ? userMap.get(msg.getSenderId()) : null;
            mm.put("senderName", sender != null ? sender.getName() : "User");
            mm.put("senderRole", sender != null ? sender.getRole().name() : "");
            mm.put("messageText", msg.getMessageText());
            mm.put("containsContactInfo", msg.getContainsContactInfo());
            mm.put("moderationAction", msg.getModerationAction());
            mm.put("createdAt", msg.getCreatedAt());
            mm.put("isRead", msg.getIsRead());
            return mm;
        }).collect(Collectors.toList());

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("assignment", toEnrichedAssignment(a, userMap, refMap));
        res.put("student", toUserSummary(a.getStudentId() != null ? userMap.get(a.getStudentId()) : null));
        res.put("expert", toUserSummary(a.getExpertId() != null ? userMap.get(a.getExpertId()) : null));
        res.put("files", enrichedFiles);
        res.put("meetings", meetings);
        res.put("messages", enrichedMessages);
        res.put("activities", enrichedActivities);
        return ResponseEntity.ok(res);
    }

    @PutMapping("/assignments/{id}/expert")
    public ResponseEntity<?> reassignExpert(@PathVariable UUID id, @RequestBody Map<String, String> body) {
        Assignment a = assignmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Assignment not found"));
        String expertIdStr = body.get("expertId");
        String oldStatus = a.getStatus().name();
        User newExpert = null;

        if (expertIdStr != null && !expertIdStr.isBlank()) {
            UUID expertUuid = UUID.fromString(expertIdStr);
            newExpert = userRepository.findById(expertUuid)
                    .orElseThrow(() -> new RuntimeException("Expert not found"));
            if (newExpert.getRole() != UserRole.EXPERT) {
                return ResponseEntity.badRequest().body(Map.of("error", "Selected user is not an Academic Expert"));
            }
            a.setExpertId(expertUuid);
            if (a.getStatus() == AssignmentStatus.PENDING_PAYMENT || a.getStatus() == AssignmentStatus.PAID) {
                a.setStatus(AssignmentStatus.ASSIGNED);
            }
        } else {
            a.setExpertId(null);
        }
        a.setUpdatedAt(Instant.now());
        assignmentRepository.save(a);

        User admin = getAdminUser();
        if (admin != null) {
            String desc = newExpert != null
                    ? "Admin assigned expert " + newExpert.getName() + " to project."
                    : "Admin cleared assigned expert.";
            activityRepository.save(AssignmentActivity.builder()
                    .assignmentId(a.getId())
                    .actorId(admin.getId())
                    .action(newExpert != null ? "EXPERT_ASSIGNED" : "EXPERT_UNASSIGNED")
                    .oldStatus(oldStatus)
                    .newStatus(a.getStatus().name())
                    .description(desc)
                    .createdAt(Instant.now())
                    .build());
        }

        Map<UUID, User> userMap = userRepository.findAll().stream()
                .collect(Collectors.toMap(User::getId, u -> u, (x, y) -> x));
        Map<UUID, String> refMap = buildReferenceCodeMap(assignmentRepository.findAll());
        return ResponseEntity.ok(toEnrichedAssignment(a, userMap, refMap));
    }

    @GetMapping("/assignments/{id}/timeline")
    public ResponseEntity<List<Map<String, Object>>> getAssignmentTimeline(@PathVariable UUID id) {
        Map<UUID, User> userMap = userRepository.findAll().stream()
                .collect(Collectors.toMap(User::getId, u -> u, (x, y) -> x));
        List<Map<String, Object>> result = activityRepository.findByAssignmentIdOrderByCreatedAtDesc(id).stream().map(act -> {
            Map<String, Object> am = new LinkedHashMap<>();
            am.put("id", act.getId());
            am.put("action", act.getAction());
            am.put("oldStatus", act.getOldStatus());
            am.put("newStatus", act.getNewStatus());
            am.put("description", act.getDescription());
            am.put("createdAt", act.getCreatedAt());
            User actor = act.getActorId() != null ? userMap.get(act.getActorId()) : null;
            am.put("actorName", actor != null ? actor.getName() : "System");
            return am;
        }).collect(Collectors.toList());
        return ResponseEntity.ok(result);
    }

    @GetMapping("/assignments/{id}/files")
    public ResponseEntity<List<Map<String, Object>>> getAssignmentFiles(@PathVariable UUID id) {
        Map<UUID, User> userMap = userRepository.findAll().stream()
                .collect(Collectors.toMap(User::getId, u -> u, (x, y) -> x));
        List<Map<String, Object>> result = assignmentFileRepository.findByAssignmentId(id).stream().map(f -> {
            Map<String, Object> fm = new LinkedHashMap<>();
            fm.put("id", f.getId());
            fm.put("originalFileName", f.getOriginalFileName());
            fm.put("fileType", f.getFileType() != null ? f.getFileType().name() : "");
            fm.put("version", f.getVersion());
            fm.put("fileSize", f.getFileSize());
            fm.put("storageKey", f.getStorageKey());
            fm.put("createdAt", f.getCreatedAt());
            User uploader = f.getUploadedBy() != null ? userMap.get(f.getUploadedBy()) : null;
            fm.put("uploaderName", uploader != null ? uploader.getName() : "Platform User");
            return fm;
        }).collect(Collectors.toList());
        return ResponseEntity.ok(result);
    }

    @GetMapping("/assignments/export")
    public ResponseEntity<String> exportAssignmentsCsvEndpoint(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String subject,
            @RequestParam(required = false) String deadlineFilter,
            @RequestParam(required = false) String expertFilter
    ) {
        List<Assignment> allAssignments = assignmentRepository.findAll();
        Map<UUID, User> userMap = userRepository.findAll().stream()
                .collect(Collectors.toMap(User::getId, u -> u, (a, b) -> a));
        Map<UUID, String> refMap = buildReferenceCodeMap(allAssignments);

        List<Assignment> filtered = filterAndSortAssignments(
                allAssignments, userMap, refMap, search, status, subject, deadlineFilter, expertFilter, "createdAt", "desc"
        );

        StringBuilder sb = new StringBuilder();
        sb.append("Assignment ID,Student,Subject,Topic,Expert,University,Status,Priority,Deadline\n");
        for (Assignment a : filtered) {
            User st = a.getStudentId() != null ? userMap.get(a.getStudentId()) : null;
            User ex = a.getExpertId() != null ? userMap.get(a.getExpertId()) : null;
            sb.append(csvCell(refMap.getOrDefault(a.getId(), a.getId().toString().substring(0, 8)))).append(',')
              .append(csvCell(st != null ? st.getName() : "—")).append(',')
              .append(csvCell(a.getSubject())).append(',')
              .append(csvCell(a.getTitle())).append(',')
              .append(csvCell(ex != null ? ex.getName() : "Not yet assigned")).append(',')
              .append(csvCell(a.getUniversityName() != null ? a.getUniversityName() : "—")).append(',')
              .append(csvCell(a.getStatus().name())).append(',')
              .append(csvCell(a.getPriority())).append(',')
              .append(csvCell(a.getDeadline() != null ? a.getDeadline().toString() : ""))
              .append('\n');
        }
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"av-overseas-assignments.csv\"")
                .contentType(MediaType.parseMediaType("text/csv; charset=utf-8"))
                .body(sb.toString());
    }

    private String csvCell(String val) {
        if (val == null) return "\"\"";
        return "\"" + val.replace("\"", "\"\"") + "\"";
    }

    @PostMapping("/assignments/bulk-assign")
    public ResponseEntity<?> bulkAssignExpert(@RequestBody Map<String, Object> body) {
        Object idsObj = body.get("assignmentIds");
        String expertIdStr = body.get("expertId") != null ? body.get("expertId").toString() : null;
        if (!(idsObj instanceof List<?> idList) || expertIdStr == null || expertIdStr.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "assignmentIds and expertId are required"));
        }
        UUID expertUuid = UUID.fromString(expertIdStr);
        User expert = userRepository.findById(expertUuid)
                .orElseThrow(() -> new RuntimeException("Expert not found"));
        if (expert.getRole() != UserRole.EXPERT) {
            return ResponseEntity.badRequest().body(Map.of("error", "Selected user is not an Academic Expert"));
        }
        User admin = getAdminUser();
        int updated = 0;
        for (Object rawId : idList) {
            if (rawId == null) continue;
            UUID aid = UUID.fromString(rawId.toString());
            Optional<Assignment> opt = assignmentRepository.findById(aid);
            if (opt.isPresent()) {
                Assignment a = opt.get();
                String oldStatus = a.getStatus().name();
                a.setExpertId(expertUuid);
                if (a.getStatus() == AssignmentStatus.PENDING_PAYMENT || a.getStatus() == AssignmentStatus.PAID) {
                    a.setStatus(AssignmentStatus.ASSIGNED);
                }
                a.setUpdatedAt(Instant.now());
                assignmentRepository.save(a);
                if (admin != null) {
                    activityRepository.save(AssignmentActivity.builder()
                            .assignmentId(a.getId())
                            .actorId(admin.getId())
                            .action("BULK_EXPERT_ASSIGNED")
                            .oldStatus(oldStatus)
                            .newStatus(a.getStatus().name())
                            .description("Admin bulk-assigned expert " + expert.getName())
                            .createdAt(Instant.now())
                            .build());
                }
                updated++;
            }
        }
        return ResponseEntity.ok(Map.of("updated", updated, "expertName", expert.getName()));
    }

    private Map<String, Object> toEnrichedStudent(User u, List<Assignment> studentAssignments) {
        long totalOrders = studentAssignments.size();
        long activeProjects = studentAssignments.stream().filter(a -> !isCompletedOrClosed(a)).count();
        long completedProjects = totalOrders - activeProjects;
        List<String> universities = studentAssignments.stream()
                .map(Assignment::getUniversityName)
                .filter(Objects::nonNull)
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .distinct()
                .collect(Collectors.toList());

        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", u.getId());
        m.put("shortId", u.getId().toString().substring(0, 8));
        m.put("name", u.getName());
        m.put("email", u.getEmail());
        m.put("role", u.getRole().name());
        m.put("active", u.getActive());
        m.put("createdAt", u.getCreatedAt());
        m.put("totalOrders", totalOrders);
        m.put("activeProjects", activeProjects);
        m.put("completedProjects", completedProjects);
        m.put("universities", universities);
        return m;
    }

    @GetMapping("/students")
    public ResponseEntity<Map<String, Object>> getAdminStudents(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir
    ) {
        List<User> allStudents = userRepository.findByRole(UserRole.STUDENT);
        List<Assignment> allAssignments = assignmentRepository.findAll();
        Map<UUID, List<Assignment>> byStudent = allAssignments.stream()
                .filter(a -> a.getStudentId() != null)
                .collect(Collectors.groupingBy(Assignment::getStudentId));

        long totalStudents = allStudents.size();
        long activeAccounts = allStudents.stream().filter(User::getActive).count();
        long totalOrders = allAssignments.size();
        long activeWorkspaces = allAssignments.stream().filter(a -> !isCompletedOrClosed(a)).count();

        String q = search == null ? "" : search.trim().toLowerCase();
        List<User> filtered = allStudents.stream().filter(u -> {
            if (!q.isEmpty()) {
                boolean matches = (u.getName() != null && u.getName().toLowerCase().contains(q))
                        || (u.getEmail() != null && u.getEmail().toLowerCase().contains(q))
                        || u.getId().toString().toLowerCase().contains(q);
                if (!matches) return false;
            }
            if (status != null && !status.isBlank() && !"ALL".equalsIgnoreCase(status)) {
                if ("ACTIVE".equalsIgnoreCase(status) && !u.getActive()) return false;
                if ("INACTIVE".equalsIgnoreCase(status) && u.getActive()) return false;
            }
            return true;
        }).collect(Collectors.toList());

        Comparator<User> cmp;
        switch ((sortBy == null ? "createdAt" : sortBy).toLowerCase()) {
            case "name":
                cmp = Comparator.comparing(u -> u.getName() != null ? u.getName().toLowerCase() : "");
                break;
            case "orders":
                cmp = Comparator.comparingLong(u -> byStudent.getOrDefault(u.getId(), List.of()).size());
                break;
            default:
                cmp = Comparator.comparing(User::getCreatedAt, Comparator.nullsLast(Comparator.naturalOrder()));
                break;
        }
        if ("desc".equalsIgnoreCase(sortDir)) cmp = cmp.reversed();
        filtered.sort(cmp);

        List<Map<String, Object>> items = filtered.stream()
                .map(u -> toEnrichedStudent(u, byStudent.getOrDefault(u.getId(), List.of())))
                .collect(Collectors.toList());

        Map<String, Object> counts = new LinkedHashMap<>();
        counts.put("totalStudents", totalStudents);
        counts.put("totalOrders", totalOrders);
        counts.put("activeWorkspaces", activeWorkspaces);
        counts.put("activeAccounts", activeAccounts);

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("items", items);
        res.put("counts", counts);
        return ResponseEntity.ok(res);
    }

    @GetMapping("/students/{id}")
    public ResponseEntity<?> getAdminStudentDetail(@PathVariable UUID id) {
        User student = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Student not found"));
        if (student.getRole() != UserRole.STUDENT) {
            return ResponseEntity.badRequest().body(Map.of("error", "User is not a student"));
        }

        List<Assignment> allAssignments = assignmentRepository.findAll();
        Map<UUID, User> userMap = userRepository.findAll().stream()
                .collect(Collectors.toMap(User::getId, u -> u, (a, b) -> a));
        Map<UUID, String> refMap = buildReferenceCodeMap(allAssignments);

        List<Assignment> studentAssignments = allAssignments.stream()
                .filter(a -> id.equals(a.getStudentId()))
                .sorted(Comparator.comparing(Assignment::getCreatedAt, Comparator.nullsLast(Comparator.naturalOrder())).reversed())
                .collect(Collectors.toList());

        List<Map<String, Object>> enrichedAssignments = studentAssignments.stream()
                .map(a -> toEnrichedAssignment(a, userMap, refMap))
                .collect(Collectors.toList());

        Set<UUID> assignmentIds = studentAssignments.stream().map(Assignment::getId).collect(Collectors.toSet());
        List<Meeting> meetings = meetingRepository.findAll().stream()
                .filter(m -> id.equals(m.getStudentId()) || (m.getAssignmentId() != null && assignmentIds.contains(m.getAssignmentId())))
                .sorted(Comparator.comparing(Meeting::getScheduledAt, Comparator.nullsLast(Comparator.naturalOrder())).reversed())
                .collect(Collectors.toList());

        List<Map<String, Object>> recentMessages = new ArrayList<>();
        for (Assignment a : studentAssignments) {
            for (ChatMessage msg : chatMessageRepository.findByAssignmentIdOrderByCreatedAtAsc(a.getId())) {
                Map<String, Object> mm = new LinkedHashMap<>();
                mm.put("id", msg.getId());
                mm.put("assignmentTitle", a.getTitle());
                mm.put("referenceCode", refMap.getOrDefault(a.getId(), ""));
                User sender = msg.getSenderId() != null ? userMap.get(msg.getSenderId()) : null;
                mm.put("senderName", sender != null ? sender.getName() : "User");
                mm.put("senderRole", sender != null ? sender.getRole().name() : "");
                mm.put("messageText", msg.getMessageText());
                mm.put("createdAt", msg.getCreatedAt());
                recentMessages.add(mm);
            }
        }
        recentMessages.sort((m1, m2) -> {
            Instant i1 = (Instant) m1.get("createdAt");
            Instant i2 = (Instant) m2.get("createdAt");
            if (i1 == null || i2 == null) return 0;
            return i2.compareTo(i1);
        });

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("student", toEnrichedStudent(student, studentAssignments));
        res.put("assignments", enrichedAssignments);
        res.put("meetings", meetings);
        res.put("messages", recentMessages.stream().limit(25).collect(Collectors.toList()));
        return ResponseEntity.ok(res);
    }

    @PutMapping("/students/{id}")
    public ResponseEntity<?> updateAdminStudent(@PathVariable UUID id, @RequestBody Map<String, String> body) {
        User student = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Student not found"));
        String name = body.get("name");
        String email = body.get("email");
        if (name != null && !name.isBlank()) student.setName(name.trim());
        if (email != null && !email.isBlank() && !email.trim().equalsIgnoreCase(student.getEmail())) {
            if (userRepository.findByEmail(email.trim()).isPresent()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Email is already in use"));
            }
            student.setEmail(email.trim());
        }
        userRepository.save(student);
        List<Assignment> studentAssignments = assignmentRepository.findAll().stream()
                .filter(a -> id.equals(a.getStudentId()))
                .collect(Collectors.toList());
        return ResponseEntity.ok(toEnrichedStudent(student, studentAssignments));
    }

    @PatchMapping("/students/{id}/status")
    public ResponseEntity<?> toggleAdminStudentStatus(@PathVariable UUID id, @RequestBody Map<String, Boolean> body) {
        User student = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Student not found"));
        Boolean active = body.get("active");
        if (active == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "active boolean is required"));
        }
        student.setActive(active);
        userRepository.save(student);
        List<Assignment> studentAssignments = assignmentRepository.findAll().stream()
                .filter(a -> id.equals(a.getStudentId()))
                .collect(Collectors.toList());
        return ResponseEntity.ok(toEnrichedStudent(student, studentAssignments));
    }

    @GetMapping("/students/export")
    public ResponseEntity<String> exportAdminStudentsCsv(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String status
    ) {
        List<User> allStudents = userRepository.findByRole(UserRole.STUDENT);
        Map<UUID, List<Assignment>> byStudent = assignmentRepository.findAll().stream()
                .filter(a -> a.getStudentId() != null)
                .collect(Collectors.groupingBy(Assignment::getStudentId));

        String q = search == null ? "" : search.trim().toLowerCase();
        StringBuilder sb = new StringBuilder();
        sb.append("Student ID,Name,Email,Joined Date,Total Orders,Active Projects,Account Status\n");
        for (User u : allStudents) {
            if (!q.isEmpty()) {
                boolean matches = (u.getName() != null && u.getName().toLowerCase().contains(q))
                        || (u.getEmail() != null && u.getEmail().toLowerCase().contains(q))
                        || u.getId().toString().toLowerCase().contains(q);
                if (!matches) continue;
            }
            if (status != null && !status.isBlank() && !"ALL".equalsIgnoreCase(status)) {
                if ("ACTIVE".equalsIgnoreCase(status) && !u.getActive()) continue;
                if ("INACTIVE".equalsIgnoreCase(status) && u.getActive()) continue;
            }
            List<Assignment> list = byStudent.getOrDefault(u.getId(), List.of());
            long activeProjects = list.stream().filter(a -> !isCompletedOrClosed(a)).count();
            sb.append(csvCell(u.getId().toString().substring(0, 8))).append(',')
              .append(csvCell(u.getName())).append(',')
              .append(csvCell(u.getEmail())).append(',')
              .append(csvCell(u.getCreatedAt() != null ? u.getCreatedAt().toString() : "")).append(',')
              .append(list.size()).append(',')
              .append(activeProjects).append(',')
              .append(u.getActive() ? "Active" : "Inactive")
              .append('\n');
        }
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"av-overseas-students.csv\"")
                .contentType(MediaType.parseMediaType("text/csv; charset=utf-8"))
                .body(sb.toString());
    }

    private Map<String, Object> toEnrichedExpert(User u, List<Assignment> expertAssignments) {
        long totalAssigned = expertAssignments.size();
        long activeAssigned = expertAssignments.stream().filter(a -> !isCompletedOrClosed(a)).count();
        long completedAssigned = totalAssigned - activeAssigned;

        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", u.getId());
        m.put("shortId", u.getId().toString().substring(0, 8));
        m.put("name", u.getName());
        m.put("email", u.getEmail());
        m.put("role", u.getRole().name());
        m.put("active", u.getActive());
        m.put("createdAt", u.getCreatedAt());
        m.put("phoneNumber", u.getPhoneNumber());
        m.put("qualifications", u.getQualifications());
        m.put("yearsOfExperience", u.getYearsOfExperience());
        m.put("specialization", u.getSpecialization());
        m.put("bio", u.getBio());
        m.put("availabilityStatus", u.getAvailabilityStatus());
        m.put("totalProjects", totalAssigned);
        m.put("activeProjects", activeAssigned);
        m.put("completedProjects", completedAssigned);
        return m;
    }

    @GetMapping("/experts")
    public ResponseEntity<Map<String, Object>> getAdminExperts(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String availability,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        List<User> allExperts = userRepository.findByRole(UserRole.EXPERT);
        List<Assignment> allAssignments = assignmentRepository.findAll();
        Map<UUID, List<Assignment>> byExpert = allAssignments.stream()
                .filter(a -> a.getExpertId() != null)
                .collect(Collectors.groupingBy(Assignment::getExpertId));

        long totalExperts = allExperts.size();
        long activeExperts = allExperts.stream().filter(User::getActive).count();
        long inactiveExperts = totalExperts - activeExperts;
        long assignedProjects = allAssignments.stream().filter(a -> a.getExpertId() != null).count();

        String q = search == null ? "" : search.trim().toLowerCase();
        List<User> filtered = allExperts.stream().filter(u -> {
            if (!q.isEmpty()) {
                boolean matches = (u.getName() != null && u.getName().toLowerCase().contains(q))
                        || (u.getEmail() != null && u.getEmail().toLowerCase().contains(q))
                        || (u.getSpecialization() != null && u.getSpecialization().toLowerCase().contains(q))
                        || u.getId().toString().toLowerCase().contains(q);
                if (!matches) return false;
            }
            if (status != null && !status.isBlank() && !"ALL".equalsIgnoreCase(status)) {
                if ("ACTIVE".equalsIgnoreCase(status) && !u.getActive()) return false;
                if ("INACTIVE".equalsIgnoreCase(status) && u.getActive()) return false;
            }
            if (availability != null && !availability.isBlank() && !"ALL".equalsIgnoreCase(availability)) {
                if (!availability.equalsIgnoreCase(u.getAvailabilityStatus())) return false;
            }
            return true;
        }).collect(Collectors.toList());

        Comparator<User> cmp;
        switch ((sortBy == null ? "createdAt" : sortBy).toLowerCase()) {
            case "name":
                cmp = Comparator.comparing(u -> u.getName() != null ? u.getName().toLowerCase() : "");
                break;
            case "workload":
                cmp = Comparator.comparingLong(u -> byExpert.getOrDefault(u.getId(), List.of()).stream().filter(a -> !isCompletedOrClosed(a)).count());
                break;
            default:
                cmp = Comparator.comparing(User::getCreatedAt, Comparator.nullsLast(Comparator.naturalOrder()));
                break;
        }
        if ("desc".equalsIgnoreCase(sortDir)) cmp = cmp.reversed();
        filtered.sort(cmp);

        int safeSize = Math.max(1, Math.min(size, 100));
        int safePage = Math.max(0, page);
        int totalItems = filtered.size();
        int totalPages = Math.max(1, (int) Math.ceil((double) totalItems / safeSize));
        int fromIndex = Math.min(safePage * safeSize, totalItems);
        int toIndex = Math.min(fromIndex + safeSize, totalItems);

        List<Map<String, Object>> items = filtered.subList(fromIndex, toIndex).stream()
                .map(u -> toEnrichedExpert(u, byExpert.getOrDefault(u.getId(), List.of())))
                .collect(Collectors.toList());

        Map<String, Object> counts = new LinkedHashMap<>();
        counts.put("totalExperts", totalExperts);
        counts.put("activeExperts", activeExperts);
        counts.put("inactiveExperts", inactiveExperts);
        counts.put("assignedProjects", assignedProjects);

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("items", items);
        res.put("totalItems", totalItems);
        res.put("totalPages", totalPages);
        res.put("page", safePage);
        res.put("size", safeSize);
        res.put("counts", counts);
        return ResponseEntity.ok(res);
    }

    @PostMapping("/experts")
    public ResponseEntity<?> createAdminExpert(@RequestBody Map<String, Object> body) {
        String name = body.get("name") != null ? body.get("name").toString().trim() : "";
        String email = body.get("email") != null ? body.get("email").toString().trim().toLowerCase() : "";
        String qualifications = body.get("qualifications") != null ? body.get("qualifications").toString().trim() : "";
        String specialization = body.get("specialization") != null ? body.get("specialization").toString().trim() : "";
        String bio = body.get("bio") != null ? body.get("bio").toString().trim() : "";
        String phoneNumber = body.get("phoneNumber") != null ? body.get("phoneNumber").toString().trim() : null;
        String availabilityStatus = body.get("availabilityStatus") != null ? body.get("availabilityStatus").toString().trim().toUpperCase() : "AVAILABLE";
        Integer yearsExp = null;
        if (body.get("yearsOfExperience") != null && !body.get("yearsOfExperience").toString().isBlank()) {
            yearsExp = Integer.parseInt(body.get("yearsOfExperience").toString());
        }

        if (name.isEmpty() || email.isEmpty() || qualifications.isEmpty() || specialization.isEmpty() || bio.isEmpty() || yearsExp == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "All required expert fields must be provided."));
        }
        if (userRepository.findByEmail(email).isPresent()) {
            return ResponseEntity.badRequest().body(Map.of("error", "An account with this email already exists."));
        }

        User expert = new User();
        expert.setName(name);
        expert.setEmail(email);
        expert.setPasswordHash(passwordEncoder.encode(UUID.randomUUID().toString()));
        expert.setRole(UserRole.EXPERT);
        expert.setCreatedAt(Instant.now());
        expert.setActive(true);
        expert.setPhoneNumber(phoneNumber);
        expert.setQualifications(qualifications);
        expert.setYearsOfExperience(yearsExp);
        expert.setSpecialization(specialization);
        expert.setBio(bio);
        expert.setAvailabilityStatus(availabilityStatus);

        userRepository.save(expert);
        return ResponseEntity.ok(toEnrichedExpert(expert, List.of()));
    }

    @GetMapping("/experts/{id}")
    public ResponseEntity<?> getAdminExpertDetail(@PathVariable UUID id) {
        User expert = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Expert not found"));
        if (expert.getRole() != UserRole.EXPERT) {
            return ResponseEntity.badRequest().body(Map.of("error", "User is not an expert"));
        }

        List<Assignment> allAssignments = assignmentRepository.findAll();
        Map<UUID, User> userMap = userRepository.findAll().stream()
                .collect(Collectors.toMap(User::getId, u -> u, (a, b) -> a));
        Map<UUID, String> refMap = buildReferenceCodeMap(allAssignments);

        List<Assignment> expertAssignments = allAssignments.stream()
                .filter(a -> id.equals(a.getExpertId()))
                .sorted(Comparator.comparing(Assignment::getCreatedAt, Comparator.nullsLast(Comparator.naturalOrder())).reversed())
                .collect(Collectors.toList());

        List<Map<String, Object>> enrichedAssignments = expertAssignments.stream()
                .map(a -> toEnrichedAssignment(a, userMap, refMap))
                .collect(Collectors.toList());

        List<Meeting> meetings = meetingRepository.findAll().stream()
                .filter(m -> id.equals(m.getExpertId()))
                .sorted(Comparator.comparing(Meeting::getScheduledAt, Comparator.nullsLast(Comparator.naturalOrder())).reversed())
                .collect(Collectors.toList());

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("expert", toEnrichedExpert(expert, expertAssignments));
        res.put("assignments", enrichedAssignments);
        res.put("meetings", meetings);
        return ResponseEntity.ok(res);
    }

    @PutMapping("/experts/{id}")
    public ResponseEntity<?> updateAdminExpert(@PathVariable UUID id, @RequestBody Map<String, Object> body) {
        User expert = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Expert not found"));
        if (body.get("name") != null && !body.get("name").toString().isBlank()) {
            expert.setName(body.get("name").toString().trim());
        }
        if (body.get("email") != null && !body.get("email").toString().isBlank()) {
            String newEmail = body.get("email").toString().trim().toLowerCase();
            if (!newEmail.equalsIgnoreCase(expert.getEmail()) && userRepository.findByEmail(newEmail).isPresent()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Email is already in use."));
            }
            expert.setEmail(newEmail);
        }
        if (body.containsKey("phoneNumber")) {
            expert.setPhoneNumber(body.get("phoneNumber") != null ? body.get("phoneNumber").toString().trim() : null);
        }
        if (body.containsKey("qualifications")) {
            expert.setQualifications(body.get("qualifications") != null ? body.get("qualifications").toString().trim() : null);
        }
        if (body.containsKey("yearsOfExperience") && body.get("yearsOfExperience") != null && !body.get("yearsOfExperience").toString().isBlank()) {
            expert.setYearsOfExperience(Integer.parseInt(body.get("yearsOfExperience").toString()));
        }
        if (body.containsKey("specialization")) {
            expert.setSpecialization(body.get("specialization") != null ? body.get("specialization").toString().trim() : null);
        }
        if (body.containsKey("bio")) {
            expert.setBio(body.get("bio") != null ? body.get("bio").toString().trim() : null);
        }
        if (body.containsKey("availabilityStatus") && body.get("availabilityStatus") != null) {
            expert.setAvailabilityStatus(body.get("availabilityStatus").toString().trim().toUpperCase());
        }
        userRepository.save(expert);

        List<Assignment> expertAssignments = assignmentRepository.findAll().stream()
                .filter(a -> id.equals(a.getExpertId()))
                .collect(Collectors.toList());
        return ResponseEntity.ok(toEnrichedExpert(expert, expertAssignments));
    }

    @PatchMapping("/experts/{id}/status")
    public ResponseEntity<?> toggleAdminExpertStatus(@PathVariable UUID id, @RequestBody Map<String, Boolean> body) {
        User expert = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Expert not found"));
        Boolean active = body.get("active");
        if (active == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "active boolean is required"));
        }
        expert.setActive(active);
        userRepository.save(expert);

        List<Assignment> expertAssignments = assignmentRepository.findAll().stream()
                .filter(a -> id.equals(a.getExpertId()))
                .collect(Collectors.toList());
        return ResponseEntity.ok(toEnrichedExpert(expert, expertAssignments));
    }

    @GetMapping("/experts/export")
    public ResponseEntity<String> exportAdminExpertsCsv(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String status
    ) {
        List<User> allExperts = userRepository.findByRole(UserRole.EXPERT);
        Map<UUID, List<Assignment>> byExpert = assignmentRepository.findAll().stream()
                .filter(a -> a.getExpertId() != null)
                .collect(Collectors.groupingBy(Assignment::getExpertId));

        String q = search == null ? "" : search.trim().toLowerCase();
        StringBuilder sb = new StringBuilder();
        sb.append("Expert ID,Name,Email,Specialization,Availability,Active Projects,Total Projects,Account Status\n");
        for (User u : allExperts) {
            if (!q.isEmpty()) {
                boolean matches = (u.getName() != null && u.getName().toLowerCase().contains(q))
                        || (u.getEmail() != null && u.getEmail().toLowerCase().contains(q))
                        || (u.getSpecialization() != null && u.getSpecialization().toLowerCase().contains(q));
                if (!matches) continue;
            }
            if (status != null && !status.isBlank() && !"ALL".equalsIgnoreCase(status)) {
                if ("ACTIVE".equalsIgnoreCase(status) && !u.getActive()) continue;
                if ("INACTIVE".equalsIgnoreCase(status) && u.getActive()) continue;
            }
            List<Assignment> list = byExpert.getOrDefault(u.getId(), List.of());
            long activeProjects = list.stream().filter(a -> !isCompletedOrClosed(a)).count();
            sb.append(csvCell(u.getId().toString().substring(0, 8))).append(',')
              .append(csvCell(u.getName())).append(',')
              .append(csvCell(u.getEmail())).append(',')
              .append(csvCell(u.getSpecialization() != null ? u.getSpecialization() : "—")).append(',')
              .append(csvCell(u.getAvailabilityStatus())).append(',')
              .append(activeProjects).append(',')
              .append(list.size()).append(',')
              .append(u.getActive() ? "Active" : "Inactive")
              .append('\n');
        }
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"av-overseas-experts.csv\"")
                .contentType(MediaType.parseMediaType("text/csv; charset=utf-8"))
                .body(sb.toString());
    }

    private boolean isLiveNow(Meeting m, Instant now) {
        if (m.getStatus() == MeetingStatus.LIVE) return true;
        if (m.getStatus() != MeetingStatus.SCHEDULED && m.getStatus() != MeetingStatus.UPCOMING) return false;
        if (m.getScheduledAt() == null) return false;
        int dur = m.getDurationMinutes() != null ? m.getDurationMinutes() : 45;
        Instant end = m.getScheduledAt().plusSeconds(dur * 60L);
        return !now.isBefore(m.getScheduledAt()) && now.isBefore(end);
    }

    private Map<String, Object> toEnrichedMeeting(Meeting m, Map<UUID, User> userMap, Instant now) {
        User st = m.getStudentId() != null ? userMap.get(m.getStudentId()) : null;
        User ex = m.getExpertId() != null ? userMap.get(m.getExpertId()) : null;
        boolean live = isLiveNow(m, now);
        String effectiveStatus = live ? "LIVE"
                : (m.getStatus() == MeetingStatus.UPCOMING ? "SCHEDULED" : m.getStatus().name());

        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", m.getId());
        map.put("shortId", m.getId().toString().substring(0, 8));
        map.put("title", m.getTitle() != null && !m.getTitle().isBlank() ? m.getTitle() : m.getType().name().replace('_', ' '));
        map.put("assignmentId", m.getAssignmentId());
        map.put("studentId", m.getStudentId());
        map.put("studentName", st != null ? st.getName() : "—");
        map.put("expertId", m.getExpertId());
        map.put("expertName", ex != null ? ex.getName() : "—");
        map.put("type", m.getType().name());
        map.put("scheduledAt", m.getScheduledAt());
        map.put("durationMinutes", m.getDurationMinutes() != null ? m.getDurationMinutes() : 45);
        map.put("platform", m.getPlatform() != null ? m.getPlatform() : "Google Meet");
        map.put("meetingLink", m.getMeetingLink());
        map.put("status", m.getStatus().name());
        map.put("effectiveStatus", effectiveStatus);
        map.put("isLive", live);
        map.put("purpose", m.getPurpose());
        map.put("expertNotes", m.getExpertNotes());
        map.put("discussionSummary", m.getDiscussionSummary());
        map.put("followUpActions", m.getFollowUpActions());
        map.put("attendanceStatus", m.getAttendanceStatus());
        map.put("cancellationReason", m.getCancellationReason());
        map.put("timezone", m.getTimezone());
        map.put("createdAt", m.getCreatedAt());
        return map;
    }

    private boolean hasMeetingConflict(UUID studentId, UUID expertId, Instant start, int durationMinutes, UUID excludeMeetingId) {
        Instant end = start.plusSeconds(durationMinutes * 60L);
        for (Meeting existing : meetingRepository.findAll()) {
            if (excludeMeetingId != null && excludeMeetingId.equals(existing.getId())) continue;
            if (existing.getStatus() == MeetingStatus.CANCELLED || existing.getStatus() == MeetingStatus.COMPLETED || existing.getStatus() == MeetingStatus.NO_SHOW) {
                continue;
            }
            boolean sameParticipant = (studentId != null && studentId.equals(existing.getStudentId()))
                    || (expertId != null && expertId.equals(existing.getExpertId()));
            if (!sameParticipant || existing.getScheduledAt() == null) continue;
            int exDur = existing.getDurationMinutes() != null ? existing.getDurationMinutes() : 45;
            Instant exStart = existing.getScheduledAt();
            Instant exEnd = exStart.plusSeconds(exDur * 60L);
            if (start.isBefore(exEnd) && end.isAfter(exStart)) {
                return true;
            }
        }
        return false;
    }

    @GetMapping("/meetings")
    public ResponseEntity<Map<String, Object>> getAdminMeetings(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String platform,
            @RequestParam(required = false) String studentId,
            @RequestParam(required = false) String expertId
    ) {
        Instant now = Instant.now();
        List<Meeting> all = meetingRepository.findAll();
        Map<UUID, User> userMap = userRepository.findAll().stream()
                .collect(Collectors.toMap(User::getId, u -> u, (a, b) -> a));

        long scheduledCount = all.stream().filter(m -> (m.getStatus() == MeetingStatus.SCHEDULED || m.getStatus() == MeetingStatus.UPCOMING) && !isLiveNow(m, now)).count();
        long liveCount = all.stream().filter(m -> isLiveNow(m, now)).count();
        long completedCount = all.stream().filter(m -> m.getStatus() == MeetingStatus.COMPLETED).count();
        long cancelledOrNoShowCount = all.stream().filter(m -> m.getStatus() == MeetingStatus.CANCELLED || m.getStatus() == MeetingStatus.NO_SHOW).count();

        String q = search == null ? "" : search.trim().toLowerCase();
        List<Map<String, Object>> filtered = all.stream()
                .map(m -> toEnrichedMeeting(m, userMap, now))
                .filter(m -> {
                    if (!q.isEmpty()) {
                        String title = String.valueOf(m.get("title")).toLowerCase();
                        String st = String.valueOf(m.get("studentName")).toLowerCase();
                        String ex = String.valueOf(m.get("expertName")).toLowerCase();
                        String idStr = String.valueOf(m.get("id")).toLowerCase();
                        if (!title.contains(q) && !st.contains(q) && !ex.contains(q) && !idStr.contains(q)) return false;
                    }
                    if (type != null && !type.isBlank() && !"ALL".equalsIgnoreCase(type)) {
                        if (!type.equalsIgnoreCase(String.valueOf(m.get("type")))) return false;
                    }
                    if (status != null && !status.isBlank() && !"ALL".equalsIgnoreCase(status)) {
                        if (!status.equalsIgnoreCase(String.valueOf(m.get("effectiveStatus")))) return false;
                    }
                    if (platform != null && !platform.isBlank() && !"ALL".equalsIgnoreCase(platform)) {
                        if (!platform.equalsIgnoreCase(String.valueOf(m.get("platform")))) return false;
                    }
                    if (studentId != null && !studentId.isBlank() && !"ALL".equalsIgnoreCase(studentId)) {
                        if (!studentId.equals(String.valueOf(m.get("studentId")))) return false;
                    }
                    if (expertId != null && !expertId.isBlank() && !"ALL".equalsIgnoreCase(expertId)) {
                        if (!expertId.equals(String.valueOf(m.get("expertId")))) return false;
                    }
                    return true;
                })
                .sorted((a, b) -> {
                    Instant ia = (Instant) a.get("scheduledAt");
                    Instant ib = (Instant) b.get("scheduledAt");
                    if (ia == null || ib == null) return 0;
                    return ib.compareTo(ia);
                })
                .collect(Collectors.toList());

        List<Map<String, Object>> upcomingAndLive = filtered.stream()
                .filter(m -> {
                    String eff = String.valueOf(m.get("effectiveStatus"));
                    return "SCHEDULED".equals(eff) || "LIVE".equals(eff);
                })
                .collect(Collectors.toList());

        List<Map<String, Object>> history = filtered.stream()
                .filter(m -> {
                    String eff = String.valueOf(m.get("effectiveStatus"));
                    return "COMPLETED".equals(eff) || "CANCELLED".equals(eff) || "NO_SHOW".equals(eff);
                })
                .collect(Collectors.toList());

        Map<String, Object> counts = new LinkedHashMap<>();
        counts.put("scheduled", scheduledCount);
        counts.put("live", liveCount);
        counts.put("completed", completedCount);
        counts.put("cancelledOrNoShow", cancelledOrNoShowCount);

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("upcomingAndLive", upcomingAndLive);
        res.put("history", history);
        res.put("counts", counts);
        return ResponseEntity.ok(res);
    }

    @PostMapping("/meetings")
    public ResponseEntity<?> createAdminMeeting(@RequestBody Map<String, Object> body) {
        String title = body.get("title") != null ? body.get("title").toString().trim() : "";
        String studentIdStr = body.get("studentId") != null ? body.get("studentId").toString().trim() : "";
        String expertIdStr = body.get("expertId") != null ? body.get("expertId").toString().trim() : "";
        String typeStr = body.get("type") != null ? body.get("type").toString().trim() : "TUTORING_SESSION";
        String scheduledAtStr = body.get("scheduledAt") != null ? body.get("scheduledAt").toString().trim() : "";
        String platform = body.get("platform") != null ? body.get("platform").toString().trim() : "Google Meet";
        String purpose = body.get("purpose") != null ? body.get("purpose").toString().trim() : "";
        String meetingLink = body.get("meetingLink") != null ? body.get("meetingLink").toString().trim() : "";
        int duration = body.get("durationMinutes") != null && !body.get("durationMinutes").toString().isBlank()
                ? Integer.parseInt(body.get("durationMinutes").toString()) : 45;

        if (title.isEmpty() || studentIdStr.isEmpty() || expertIdStr.isEmpty() || scheduledAtStr.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Title, student, expert, and date/time are required."));
        }

        UUID studentUuid = UUID.fromString(studentIdStr);
        UUID expertUuid = UUID.fromString(expertIdStr);
        Instant scheduledAt = Instant.parse(scheduledAtStr);

        if (hasMeetingConflict(studentUuid, expertUuid, scheduledAt, duration, null)) {
            return ResponseEntity.badRequest().body(Map.of("error", "Scheduling conflict: student or expert already has an overlapping meeting."));
        }

        if (meetingLink.isEmpty()) {
            meetingLink = "https://meet.jit.si/av-overseas-" + UUID.randomUUID().toString().substring(0, 8);
        }

        Meeting m = new Meeting();
        m.setTitle(title);
        m.setStudentId(studentUuid);
        m.setExpertId(expertUuid);
        m.setType(MeetingType.valueOf(typeStr));
        m.setScheduledAt(scheduledAt);
        m.setDurationMinutes(duration);
        m.setPlatform(platform);
        m.setMeetingLink(meetingLink);
        m.setPurpose(purpose);
        m.setStatus(MeetingStatus.SCHEDULED);
        m.setStudentConfirmed(false);
        m.setAttendanceStatus("PENDING");
        m.setTimezone("Asia/Kolkata");
        m.setCreatedAt(Instant.now());
        m.setUpdatedAt(Instant.now());

        meetingRepository.save(m);

        Map<UUID, User> userMap = userRepository.findAll().stream()
                .collect(Collectors.toMap(User::getId, u -> u, (a, b) -> a));
        return ResponseEntity.ok(toEnrichedMeeting(m, userMap, Instant.now()));
    }

    @GetMapping("/meetings/{id}")
    public ResponseEntity<?> getAdminMeetingDetail(@PathVariable UUID id) {
        Meeting m = meetingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Meeting not found"));
        Map<UUID, User> userMap = userRepository.findAll().stream()
                .collect(Collectors.toMap(User::getId, u -> u, (a, b) -> a));
        return ResponseEntity.ok(toEnrichedMeeting(m, userMap, Instant.now()));
    }

    @PatchMapping("/meetings/{id}/reschedule")
    public ResponseEntity<?> rescheduleAdminMeeting(@PathVariable UUID id, @RequestBody Map<String, Object> body) {
        Meeting m = meetingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Meeting not found"));
        if (m.getStatus() == MeetingStatus.COMPLETED) {
            return ResponseEntity.badRequest().body(Map.of("error", "Completed meetings cannot be silently rescheduled."));
        }
        String scheduledAtStr = body.get("scheduledAt") != null ? body.get("scheduledAt").toString() : "";
        if (scheduledAtStr.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "scheduledAt is required."));
        }
        Instant newTime = Instant.parse(scheduledAtStr);
        int dur = m.getDurationMinutes() != null ? m.getDurationMinutes() : 45;
        if (hasMeetingConflict(m.getStudentId(), m.getExpertId(), newTime, dur, id)) {
            return ResponseEntity.badRequest().body(Map.of("error", "Scheduling conflict with another active meeting."));
        }
        m.setScheduledAt(newTime);
        m.setStatus(MeetingStatus.SCHEDULED);
        m.setUpdatedAt(Instant.now());
        meetingRepository.save(m);

        Map<UUID, User> userMap = userRepository.findAll().stream()
                .collect(Collectors.toMap(User::getId, u -> u, (a, b) -> a));
        return ResponseEntity.ok(toEnrichedMeeting(m, userMap, Instant.now()));
    }

    @PatchMapping("/meetings/{id}/cancel")
    public ResponseEntity<?> cancelAdminMeeting(@PathVariable UUID id, @RequestBody Map<String, String> body) {
        Meeting m = meetingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Meeting not found"));
        if (m.getStatus() == MeetingStatus.COMPLETED) {
            return ResponseEntity.badRequest().body(Map.of("error", "Completed meetings cannot be cancelled."));
        }
        m.setStatus(MeetingStatus.CANCELLED);
        m.setCancellationReason(body.getOrDefault("reason", "Cancelled by Admin"));
        m.setUpdatedAt(Instant.now());
        meetingRepository.save(m);

        Map<UUID, User> userMap = userRepository.findAll().stream()
                .collect(Collectors.toMap(User::getId, u -> u, (a, b) -> a));
        return ResponseEntity.ok(toEnrichedMeeting(m, userMap, Instant.now()));
    }

    @PatchMapping("/meetings/{id}/status")
    public ResponseEntity<?> updateAdminMeetingStatus(@PathVariable UUID id, @RequestBody Map<String, String> body) {
        Meeting m = meetingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Meeting not found"));
        String statusStr = body.get("status");
        if (statusStr != null && !statusStr.isBlank()) {
            m.setStatus(MeetingStatus.valueOf(statusStr.trim().toUpperCase()));
        }
        if (body.containsKey("attendanceStatus") && body.get("attendanceStatus") != null) {
            m.setAttendanceStatus(body.get("attendanceStatus").trim().toUpperCase());
        }
        if (body.containsKey("expertNotes") && body.get("expertNotes") != null) {
            m.setExpertNotes(body.get("expertNotes"));
        }
        m.setUpdatedAt(Instant.now());
        meetingRepository.save(m);

        Map<UUID, User> userMap = userRepository.findAll().stream()
                .collect(Collectors.toMap(User::getId, u -> u, (a, b) -> a));
        return ResponseEntity.ok(toEnrichedMeeting(m, userMap, Instant.now()));
    }

    @GetMapping("/meetings/export")
    public ResponseEntity<String> exportAdminMeetingsCsv() {
        List<Meeting> all = meetingRepository.findAll();
        Map<UUID, User> userMap = userRepository.findAll().stream()
                .collect(Collectors.toMap(User::getId, u -> u, (a, b) -> a));
        StringBuilder sb = new StringBuilder();
        sb.append("Meeting ID,Title,Type,Student,Expert,Scheduled At,Duration (min),Platform,Attendance,Status\n");
        for (Meeting m : all) {
            User st = m.getStudentId() != null ? userMap.get(m.getStudentId()) : null;
            User ex = m.getExpertId() != null ? userMap.get(m.getExpertId()) : null;
            sb.append(csvCell(m.getId().toString().substring(0, 8))).append(',')
              .append(csvCell(m.getTitle() != null ? m.getTitle() : m.getType().name())).append(',')
              .append(csvCell(m.getType().name())).append(',')
              .append(csvCell(st != null ? st.getName() : "—")).append(',')
              .append(csvCell(ex != null ? ex.getName() : "—")).append(',')
              .append(csvCell(m.getScheduledAt() != null ? m.getScheduledAt().toString() : "")).append(',')
              .append(m.getDurationMinutes() != null ? m.getDurationMinutes() : 45).append(',')
              .append(csvCell(m.getPlatform())).append(',')
              .append(csvCell(m.getAttendanceStatus())).append(',')
              .append(csvCell(m.getStatus().name()))
              .append('\n');
        }
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"av-overseas-meetings.csv\"")
                .contentType(MediaType.parseMediaType("text/csv; charset=utf-8"))
                .body(sb.toString());
    }

    @GetMapping("/conversations")
    public ResponseEntity<Map<String, Object>> getAdminConversations(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String studentId,
            @RequestParam(required = false) String expertId,
            @RequestParam(required = false, defaultValue = "ALL") String tab
    ) {
        List<Assignment> allAssignments = assignmentRepository.findAll();
        Map<UUID, User> userMap = userRepository.findAll().stream()
                .collect(Collectors.toMap(User::getId, u -> u, (a, b) -> a));
        Map<UUID, String> refMap = buildReferenceCodeMap(allAssignments);

        long totalConversations = allAssignments.size();
        long activeConversations = allAssignments.stream().filter(a -> !isCompletedOrClosed(a)).count();
        long completedProjects = totalConversations - activeConversations;
        long totalUnreadMessages = 0;

        List<Map<String, Object>> enriched = new ArrayList<>();
        for (Assignment a : allAssignments) {
            List<ChatMessage> msgs = chatMessageRepository.findByAssignmentIdOrderByCreatedAtAsc(a.getId());
            long unreadCount = msgs.stream().filter(m -> !Boolean.TRUE.equals(m.getIsRead())).count();
            totalUnreadMessages += unreadCount;
            Instant lastActivity = msgs.isEmpty() ? null : msgs.get(msgs.size() - 1).getCreatedAt();

            Map<String, Object> row = toEnrichedAssignment(a, userMap, refMap);
            row.put("unreadCount", unreadCount);
            row.put("messageCount", msgs.size());
            row.put("lastActivity", lastActivity);
            row.put("isArchived", isCompletedOrClosed(a));
            enriched.add(row);
        }

        String q = search == null ? "" : search.trim().toLowerCase();
        List<Map<String, Object>> filtered = enriched.stream().filter(row -> {
            if ("ACTIVE".equalsIgnoreCase(tab) && Boolean.TRUE.equals(row.get("isArchived"))) return false;
            if ("ARCHIVED".equalsIgnoreCase(tab) && !Boolean.TRUE.equals(row.get("isArchived"))) return false;
            if ("UNREAD".equalsIgnoreCase(tab) && ((Number) row.get("unreadCount")).longValue() == 0L) return false;

            if (!q.isEmpty()) {
                String title = String.valueOf(row.get("title")).toLowerCase();
                String st = String.valueOf(row.get("studentName")).toLowerCase();
                String ex = String.valueOf(row.get("expertName")).toLowerCase();
                String ref = String.valueOf(row.get("referenceCode")).toLowerCase();
                if (!title.contains(q) && !st.contains(q) && !ex.contains(q) && !ref.contains(q)) return false;
            }
            if (status != null && !status.isBlank() && !"ALL".equalsIgnoreCase(status)) {
                if (!status.equalsIgnoreCase(String.valueOf(row.get("status")))) return false;
            }
            if (studentId != null && !studentId.isBlank() && !"ALL".equalsIgnoreCase(studentId)) {
                if (!studentId.equals(String.valueOf(row.get("studentId")))) return false;
            }
            if (expertId != null && !expertId.isBlank() && !"ALL".equalsIgnoreCase(expertId)) {
                if (!expertId.equals(String.valueOf(row.get("expertId")))) return false;
            }
            return true;
        }).sorted((a, b) -> {
            Instant la = (Instant) a.get("lastActivity");
            Instant lb = (Instant) b.get("lastActivity");
            if (la != null && lb != null) return lb.compareTo(la);
            if (la != null) return -1;
            if (lb != null) return 1;
            Instant ca = (Instant) a.get("createdAt");
            Instant cb = (Instant) b.get("createdAt");
            if (ca != null && cb != null) return cb.compareTo(ca);
            return 0;
        }).collect(Collectors.toList());

        Map<String, Object> counts = new LinkedHashMap<>();
        counts.put("totalConversations", totalConversations);
        counts.put("activeConversations", activeConversations);
        counts.put("completedProjects", completedProjects);
        counts.put("totalUnreadMessages", totalUnreadMessages);

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("items", filtered);
        res.put("counts", counts);
        return ResponseEntity.ok(res);
    }

    @GetMapping("/conversations/{id}")
    public ResponseEntity<?> getAdminConversationDetail(@PathVariable UUID id) {
        User admin = getAdminUser();
        if (admin != null) {
            Assignment a = assignmentRepository.findById(id).orElse(null);
            if (a != null) {
                activityRepository.save(AssignmentActivity.builder()
                        .assignmentId(a.getId())
                        .actorId(admin.getId())
                        .action("ADMIN_CHAT_OPENED")
                        .oldStatus(a.getStatus().name())
                        .newStatus(a.getStatus().name())
                        .description("Admin opened conversation workspace for oversight/support.")
                        .createdAt(Instant.now())
                        .build());
            }
        }
        return getAssignmentDetail(id);
    }

    @PostMapping("/conversations/{id}/messages")
    public ResponseEntity<?> sendAdminConversationMessage(@PathVariable UUID id, @RequestBody Map<String, String> body) {
        Assignment a = assignmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Assignment not found"));
        User admin = getAdminUser();
        if (admin == null) {
            return ResponseEntity.status(401).body(Map.of("error", "Admin authentication required"));
        }
        String text = body.get("messageText") != null ? body.get("messageText").trim() : "";
        if (text.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Message text cannot be empty"));
        }

        ChatMessage msg = new ChatMessage();
        msg.setAssignmentId(a.getId());
        msg.setSenderId(admin.getId());
        msg.setReceiverId(a.getStudentId());
        msg.setMessageText(text);
        msg.setContainsContactInfo(false);
        msg.setModerationAction("ADMIN_SUPPORT");
        msg.setIsRead(false);
        msg.setCreatedAt(Instant.now());
        chatMessageRepository.save(msg);

        activityRepository.save(AssignmentActivity.builder()
                .assignmentId(a.getId())
                .actorId(admin.getId())
                .action("ADMIN_MESSAGE_SENT")
                .oldStatus(a.getStatus().name())
                .newStatus(a.getStatus().name())
                .description("Admin posted a support/moderation message in conversation.")
                .createdAt(Instant.now())
                .build());

        Map<String, Object> mm = new LinkedHashMap<>();
        mm.put("id", msg.getId());
        mm.put("senderId", admin.getId());
        mm.put("senderName", admin.getName());
        mm.put("senderRole", "ADMIN");
        mm.put("messageText", msg.getMessageText());
        mm.put("containsContactInfo", false);
        mm.put("moderationAction", "ADMIN_SUPPORT");
        mm.put("createdAt", msg.getCreatedAt());
        mm.put("isRead", false);
        return ResponseEntity.ok(mm);
    }

    @PatchMapping("/conversations/{id}/flag")
    public ResponseEntity<?> flagAdminConversation(@PathVariable UUID id, @RequestBody Map<String, Object> body) {
        Assignment a = assignmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Assignment not found"));
        boolean flagged = body.get("flagged") instanceof Boolean b ? b : !a.getAdminFlagged();
        a.setAdminFlagged(flagged);
        a.setUpdatedAt(Instant.now());
        assignmentRepository.save(a);

        User admin = getAdminUser();
        if (admin != null) {
            activityRepository.save(AssignmentActivity.builder()
                    .assignmentId(a.getId())
                    .actorId(admin.getId())
                    .action("CONVERSATION_FLAGGED")
                    .oldStatus(a.getStatus().name())
                    .newStatus(a.getStatus().name())
                    .description(flagged ? "Admin flagged conversation for review." : "Admin cleared conversation flag.")
                    .createdAt(Instant.now())
                    .build());
        }
        return ResponseEntity.ok(Map.of("adminFlagged", a.getAdminFlagged()));
    }

    private static final List<String> ALLOWED_TABLES = List.of(
            "users", "assignments", "payments", "expert_payouts",
            "meetings", "expert_availability", "assignment_files",
            "assignment_activities", "notifications", "chat_messages"
    );

    private Map<String, Object> sanitizeDbRow(Map<String, Object> row) {
        Map<String, Object> clean = new LinkedHashMap<>();
        for (Map.Entry<String, Object> e : row.entrySet()) {
            if ("password_hash".equalsIgnoreCase(e.getKey())) {
                clean.put(e.getKey(), "[REDACTED]");
            } else {
                clean.put(e.getKey(), e.getValue());
            }
        }
        return clean;
    }

    @GetMapping("/database/health")
    public ResponseEntity<Map<String, Object>> getDatabaseHealth() {
        long start = System.currentTimeMillis();
        jdbcTemplate.queryForObject("SELECT 1", Integer.class);
        long responseMs = System.currentTimeMillis() - start;

        String engine = "MySQL";
        String version = "";
        try (var conn = Objects.requireNonNull(jdbcTemplate.getDataSource()).getConnection()) {
            var meta = conn.getMetaData();
            engine = meta.getDatabaseProductName();
            version = meta.getDatabaseProductVersion();
        } catch (Exception ignored) {
        }

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("status", "CONNECTED");
        res.put("engine", engine);
        res.put("version", version);
        res.put("responseMs", responseMs);
        res.put("managedTables", ALLOWED_TABLES.size());
        res.put("userCount", userRepository.count());
        res.put("assignmentCount", assignmentRepository.count());
        res.put("activityCount", activityRepository.count());
        return ResponseEntity.ok(res);
    }

    @GetMapping("/database/tables")
    public ResponseEntity<List<Map<String, Object>>> getDatabaseTables() {
        List<Map<String, Object>> tables = new ArrayList<>();
        for (String tbl : ALLOWED_TABLES) {
            long count = 0;
            try {
                Long c = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM " + tbl, Long.class);
                count = c != null ? c : 0;
            } catch (Exception ignored) {
            }
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("name", tbl);
            m.put("label", tbl.toUpperCase());
            m.put("rowCount", count);
            tables.add(m);
        }
        return ResponseEntity.ok(tables);
    }

    @GetMapping("/database/tables/{name}/schema")
    public ResponseEntity<?> getDatabaseTableSchema(@PathVariable String name) {
        String tbl = name.toLowerCase();
        if (!ALLOWED_TABLES.contains(tbl)) {
            return ResponseEntity.badRequest().body(Map.of("error", "Table not in approved schema allowlist."));
        }
        List<Map<String, Object>> columns = new ArrayList<>();
        List<Map<String, Object>> relationships = new ArrayList<>();
        Set<String> primaryKeys = new HashSet<>();

        try (var conn = Objects.requireNonNull(jdbcTemplate.getDataSource()).getConnection()) {
            var meta = conn.getMetaData();
            String catalog = conn.getCatalog();
            try (var pkRs = meta.getPrimaryKeys(catalog, null, tbl)) {
                while (pkRs.next()) {
                    primaryKeys.add(pkRs.getString("COLUMN_NAME"));
                }
            }
            try (var fkRs = meta.getImportedKeys(catalog, null, tbl)) {
                while (fkRs.next()) {
                    Map<String, Object> rel = new LinkedHashMap<>();
                    rel.put("column", fkRs.getString("FKCOLUMN_NAME"));
                    rel.put("referencesTable", fkRs.getString("PKTABLE_NAME"));
                    rel.put("referencesColumn", fkRs.getString("PKCOLUMN_NAME"));
                    relationships.add(rel);
                }
            }
            try (var colRs = meta.getColumns(catalog, null, tbl, null)) {
                while (colRs.next()) {
                    String colName = colRs.getString("COLUMN_NAME");
                    Map<String, Object> col = new LinkedHashMap<>();
                    col.put("name", colName);
                    col.put("type", colRs.getString("TYPE_NAME"));
                    col.put("size", colRs.getInt("COLUMN_SIZE"));
                    col.put("nullable", colRs.getInt("NULLABLE") == java.sql.DatabaseMetaData.columnNullable);
                    col.put("primaryKey", primaryKeys.contains(colName));
                    col.put("defaultValue", colRs.getString("COLUMN_DEF"));
                    columns.add(col);
                }
            }
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(Map.of("error", "Unable to inspect table metadata."));
        }

        return ResponseEntity.ok(Map.of("table", tbl, "columns", columns, "relationships", relationships));
    }

    @GetMapping("/database/tables/{name}/records")
    public ResponseEntity<?> getDatabaseTableRecords(
            @PathVariable String name,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        String tbl = name.toLowerCase();
        if (!ALLOWED_TABLES.contains(tbl)) {
            return ResponseEntity.badRequest().body(Map.of("error", "Table not in approved schema allowlist."));
        }
        int safeSize = Math.max(1, Math.min(size, 50));
        int safePage = Math.max(0, page);
        int offset = safePage * safeSize;

        Long totalObj = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM " + tbl, Long.class);
        long totalItems = totalObj != null ? totalObj : 0;
        int totalPages = Math.max(1, (int) Math.ceil((double) totalItems / safeSize));

        List<Map<String, Object>> rows = jdbcTemplate
                .queryForList("SELECT * FROM " + tbl + " LIMIT " + safeSize + " OFFSET " + offset)
                .stream()
                .map(this::sanitizeDbRow)
                .collect(Collectors.toList());

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("rows", rows);
        res.put("totalItems", totalItems);
        res.put("totalPages", totalPages);
        res.put("page", safePage);
        return ResponseEntity.ok(res);
    }

    @PostMapping("/database/query")
    public ResponseEntity<?> executeReadOnlyQuery(@RequestBody Map<String, String> body) {
        String rawSql = body.get("sql") != null ? body.get("sql").trim() : "";
        if (rawSql.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "SQL query cannot be empty."));
        }
        String normalized = rawSql.replaceAll("\\s+", " ").trim();
        String upper = normalized.toUpperCase();

        if (!upper.startsWith("SELECT ") || upper.contains(";")) {
            return ResponseEntity.badRequest().body(Map.of("error", "Only single-statement SELECT queries are permitted."));
        }
        List<String> forbidden = List.of("INSERT ", "UPDATE ", "DELETE ", "DROP ", "ALTER ", "TRUNCATE ", "CREATE ", "GRANT ", "REVOKE ", "CALL ", "EXEC ", "INTO OUTFILE");
        for (String kw : forbidden) {
            if (upper.contains(kw)) {
                return ResponseEntity.badRequest().body(Map.of("error", "Write or DDL statements are strictly prohibited."));
            }
        }

        String execSql = upper.contains(" LIMIT ") ? normalized : normalized + " LIMIT 100";
        long start = System.currentTimeMillis();
        try {
            List<Map<String, Object>> rows = jdbcTemplate.queryForList(execSql).stream()
                    .limit(100)
                    .map(this::sanitizeDbRow)
                    .collect(Collectors.toList());
            long elapsed = System.currentTimeMillis() - start;
            return ResponseEntity.ok(Map.of("rows", rows, "executionMs", elapsed, "rowCount", rows.size()));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", "Query failed: " + e.getMessage()));
        }
    }

    private void ensureSettingsTables() {
        jdbcTemplate.execute("CREATE TABLE IF NOT EXISTS platform_settings (setting_key VARCHAR(120) PRIMARY KEY, setting_value TEXT NOT NULL, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)");
        jdbcTemplate.execute("CREATE TABLE IF NOT EXISTS settings_audit (id BIGINT AUTO_INCREMENT PRIMARY KEY, section VARCHAR(64) NOT NULL, actor_email VARCHAR(180) NOT NULL, summary VARCHAR(500) NOT NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)");
    }

    private Map<String, Object> defaultSettings() {
        Map<String, Object> all = new LinkedHashMap<>();

        Map<String, Object> preferences = new LinkedHashMap<>();
        preferences.put("timezone", "Asia/Kolkata");
        preferences.put("dateFormat", "DD/MM/YYYY");
        preferences.put("timeFormat", "24h");
        preferences.put("language", "en");
        preferences.put("platformName", "AV Overseas");
        all.put("preferences", preferences);

        Map<String, Object> notifications = new LinkedHashMap<>();
        notifications.put("emailAlerts", true);
        notifications.put("inAppNotifications", true);
        notifications.put("assignmentSubmitted", true);
        notifications.put("expertAssigned", true);
        notifications.put("statusChanged", true);
        notifications.put("deadlineChanged", true);
        notifications.put("meetingEvents", true);
        notifications.put("newMessage", true);
        notifications.put("expertAccountStatus", true);
        all.put("notifications", notifications);

        Map<String, Object> assignments = new LinkedHashMap<>();
        assignments.put("defaultPriority", "MEDIUM");
        assignments.put("defaultStatus", "ASSIGNED");
        assignments.put("deadlineReminderHours", 48);
        assignments.put("allowReassignment", true);
        all.put("assignments", assignments);

        Map<String, Object> meetings = new LinkedHashMap<>();
        meetings.put("defaultDurationMinutes", 45);
        meetings.put("supportedPlatforms", "Google Meet, Zoom, Jitsi");
        meetings.put("reminderMinutesBefore", 30);
        meetings.put("defaultTimezone", "Asia/Kolkata");
        all.put("meetings", meetings);

        Map<String, Object> security = new LinkedHashMap<>();
        security.put("sessionTimeoutMinutes", 120);
        security.put("minPasswordLength", 8);
        security.put("maxLoginAttempts", 5);
        security.put("auditLoggingEnabled", true);
        all.put("security", security);

        return all;
    }

    @GetMapping("/settings")
    public ResponseEntity<Map<String, Object>> getAdminSettings() {
        ensureSettingsTables();
        Map<String, Object> result = defaultSettings();
        var rows = jdbcTemplate.queryForList("SELECT setting_key, setting_value FROM platform_settings");
        var mapper = new com.fasterxml.jackson.databind.ObjectMapper();
        for (Map<String, Object> row : rows) {
            String key = String.valueOf(row.get("setting_key"));
            String val = String.valueOf(row.get("setting_value"));
            if (result.containsKey(key)) {
                try {
                    @SuppressWarnings("unchecked")
                    Map<String, Object> parsed = mapper.readValue(val, Map.class);
                    result.put(key, parsed);
                } catch (Exception ignored) {
                }
            }
        }
        return ResponseEntity.ok(result);
    }

    @PutMapping("/settings/{section}")
    public ResponseEntity<?> updateAdminSettingsSection(@PathVariable String section, @RequestBody Map<String, Object> body) {
        String sec = section.toLowerCase();
        if (!List.of("preferences", "notifications", "assignments", "meetings", "security").contains(sec)) {
            return ResponseEntity.badRequest().body(Map.of("error", "Invalid settings section."));
        }
        ensureSettingsTables();
        try {
            String json = new com.fasterxml.jackson.databind.ObjectMapper().writeValueAsString(body);
            jdbcTemplate.update(
                    "INSERT INTO platform_settings (setting_key, setting_value, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP) " +
                            "ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value), updated_at = CURRENT_TIMESTAMP",
                    sec, json
            );
            User admin = getAdminUser();
            String actor = admin != null ? admin.getEmail() : "admin";
            jdbcTemplate.update(
                    "INSERT INTO settings_audit (section, actor_email, summary) VALUES (?, ?, ?)",
                    sec, actor, "Updated " + sec + " configuration."
            );
            return ResponseEntity.ok(body);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(Map.of("error", "Failed to save settings: " + e.getMessage()));
        }
    }

    @GetMapping("/settings/audit")
    public ResponseEntity<List<Map<String, Object>>> getAdminSettingsAudit() {
        ensureSettingsTables();
        var rows = jdbcTemplate.queryForList("SELECT id, section, actor_email, summary, created_at FROM settings_audit ORDER BY created_at DESC LIMIT 30");
        return ResponseEntity.ok(rows);
    }
}
