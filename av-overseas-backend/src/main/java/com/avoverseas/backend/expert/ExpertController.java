package com.avoverseas.backend.expert;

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
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/v1/expert")
@PreAuthorize("hasRole('EXPERT')")
public class ExpertController {

    @Autowired
    private AssignmentRepository assignmentRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private MeetingRepository meetingRepository;

    @Autowired
    private ChatMessageRepository chatMessageRepository;

    @Autowired
    private AssignmentActivityRepository activityRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    private User getExpertUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email).orElse(null);
    }

    private boolean isCompleted(Assignment a) {
        return a.getStatus() == AssignmentStatus.COMPLETED
                || a.getStatus() == AssignmentStatus.DELIVERED
                || a.getStatus() == AssignmentStatus.CLOSED;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<?> getExpertDashboard() {
        User expert = getExpertUser();
        if (expert == null) {
            return ResponseEntity.status(401).body(Map.of("error", "Expert authentication required"));
        }

        UUID expertId = expert.getId();
        Instant now = Instant.now();
        Instant dueSoonThreshold = now.plusSeconds(48L * 3600L);

        Map<UUID, User> userMap = userRepository.findAll().stream()
                .collect(Collectors.toMap(User::getId, u -> u, (a, b) -> a));

        List<Assignment> myAssignments = assignmentRepository.findAll().stream()
                .filter(a -> expertId.equals(a.getExpertId()))
                .sorted(Comparator.comparing(Assignment::getDeadline, Comparator.nullsLast(Comparator.naturalOrder())))
                .collect(Collectors.toList());

        long activeTasks = myAssignments.stream()
                .filter(a -> !isCompleted(a) && a.getStatus() != AssignmentStatus.ADMIN_REVIEW)
                .count();
        long pendingReview = myAssignments.stream()
                .filter(a -> a.getStatus() == AssignmentStatus.ADMIN_REVIEW)
                .count();
        long completedTasks = myAssignments.stream()
                .filter(this::isCompleted)
                .count();

        List<Meeting> myMeetings = meetingRepository.findAll().stream()
                .filter(m -> expertId.equals(m.getExpertId()))
                .filter(m -> m.getStatus() == MeetingStatus.SCHEDULED || m.getStatus() == MeetingStatus.UPCOMING)
                .sorted(Comparator.comparing(Meeting::getScheduledAt, Comparator.nullsLast(Comparator.naturalOrder())))
                .collect(Collectors.toList());

        List<Map<String, Object>> alerts = new ArrayList<>();
        for (Assignment a : myAssignments) {
            if (!isCompleted(a) && a.getDeadline() != null && !a.getDeadline().isAfter(dueSoonThreshold)) {
                boolean overdue = a.getDeadline().isBefore(now);
                Map<String, Object> alert = new LinkedHashMap<>();
                alert.put("type", "URGENT");
                alert.put("assignmentId", a.getId());
                alert.put("title", a.getTitle());
                alert.put("message", overdue ? "Assignment deadline is overdue." : "Assignment deadline approaching within 48 hours.");
                alerts.add(alert);
            } else if (a.getStatus() == AssignmentStatus.ADMIN_REVIEW) {
                Map<String, Object> alert = new LinkedHashMap<>();
                alert.put("type", "REVIEW");
                alert.put("assignmentId", a.getId());
                alert.put("title", a.getTitle());
                alert.put("message", "Draft is currently in Admin quality review.");
                alerts.add(alert);
            }
        }

        List<Map<String, Object>> cases = myAssignments.stream().map(a -> {
            User st = a.getStudentId() != null ? userMap.get(a.getStudentId()) : null;
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", a.getId());
            m.put("studentId", a.getStudentId());
            m.put("studentName", st != null ? st.getName() : "—");
            m.put("expertId", a.getExpertId());
            m.put("title", a.getTitle());
            m.put("subject", a.getSubject());
            m.put("universityName", a.getUniversityName());
            m.put("priority", a.getPriority());
            m.put("status", a.getStatus().name());
            m.put("deadline", a.getDeadline());
            return m;
        }).collect(Collectors.toList());

        List<Map<String, Object>> meetingsList = myMeetings.stream().limit(5).map(m -> {
            User st = m.getStudentId() != null ? userMap.get(m.getStudentId()) : null;
            Map<String, Object> mm = new LinkedHashMap<>();
            mm.put("id", m.getId());
            mm.put("title", m.getTitle() != null ? m.getTitle() : m.getType().name().replace('_', ' '));
            mm.put("studentName", st != null ? st.getName() : "—");
            mm.put("scheduledAt", m.getScheduledAt());
            mm.put("platform", m.getPlatform());
            mm.put("meetingLink", m.getMeetingLink());
            return mm;
        }).collect(Collectors.toList());

        Map<String, Object> counts = new LinkedHashMap<>();
        counts.put("activeTasks", activeTasks);
        counts.put("upcomingMeetings", myMeetings.size());
        counts.put("pendingReview", pendingReview);
        counts.put("completedTasks", completedTasks);

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("counts", counts);
        res.put("alerts", alerts);
        res.put("cases", cases);
        res.put("upcomingMeetings", meetingsList);
        return ResponseEntity.ok(res);
    }

    @GetMapping("/assignments")
    public ResponseEntity<?> getExpertAssignments(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String status
    ) {
        User expert = getExpertUser();
        if (expert == null) {
            return ResponseEntity.status(401).body(Map.of("error", "Expert authentication required"));
        }
        UUID expertId = expert.getId();
        Map<UUID, User> userMap = userRepository.findAll().stream()
                .collect(Collectors.toMap(User::getId, u -> u, (a, b) -> a));

        List<Assignment> mine = assignmentRepository.findAll().stream()
                .filter(a -> expertId.equals(a.getExpertId()))
                .sorted(Comparator.comparing(Assignment::getDeadline, Comparator.nullsLast(Comparator.naturalOrder())))
                .collect(Collectors.toList());

        long assignedCount = mine.stream().filter(a -> a.getStatus() == AssignmentStatus.ASSIGNED).count();
        long inProgressCount = mine.stream().filter(a -> a.getStatus() == AssignmentStatus.IN_PROGRESS || a.getStatus() == AssignmentStatus.ADMIN_REVIEW).count();
        long completedCount = mine.stream().filter(this::isCompleted).count();

        String q = search == null ? "" : search.trim().toLowerCase();
        List<Map<String, Object>> items = mine.stream()
                .filter(a -> {
                    if (!q.isEmpty()) {
                        User st = a.getStudentId() != null ? userMap.get(a.getStudentId()) : null;
                        boolean matches = (a.getTitle() != null && a.getTitle().toLowerCase().contains(q))
                                || (a.getSubject() != null && a.getSubject().toLowerCase().contains(q))
                                || (a.getUniversityName() != null && a.getUniversityName().toLowerCase().contains(q))
                                || (st != null && st.getName().toLowerCase().contains(q));
                        if (!matches) return false;
                    }
                    if (status != null && !status.isBlank() && !"ALL".equalsIgnoreCase(status)) {
                        if (!status.equalsIgnoreCase(a.getStatus().name())) return false;
                    }
                    return true;
                })
                .map(a -> {
                    User st = a.getStudentId() != null ? userMap.get(a.getStudentId()) : null;
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("id", a.getId());
                    m.put("studentId", a.getStudentId());
                    m.put("studentName", st != null ? st.getName() : "—");
                    m.put("expertId", a.getExpertId());
                    m.put("title", a.getTitle());
                    m.put("subject", a.getSubject());
                    m.put("universityName", a.getUniversityName());
                    m.put("priority", a.getPriority());
                    m.put("status", a.getStatus().name());
                    m.put("deadline", a.getDeadline());
                    m.put("updatedAt", a.getUpdatedAt());
                    return m;
                })
                .collect(Collectors.toList());

        Map<String, Object> counts = new LinkedHashMap<>();
        counts.put("total", mine.size());
        counts.put("assigned", assignedCount);
        counts.put("inProgress", inProgressCount);
        counts.put("completed", completedCount);

        return ResponseEntity.ok(Map.of("items", items, "counts", counts));
    }

    @PatchMapping("/assignments/{id}/start")
    public ResponseEntity<?> startWorkingOnAssignment(@PathVariable UUID id) {
        User expert = getExpertUser();
        if (expert == null) {
            return ResponseEntity.status(401).body(Map.of("error", "Expert authentication required"));
        }
        Assignment a = assignmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Assignment not found"));
        if (!expert.getId().equals(a.getExpertId())) {
            return ResponseEntity.status(403).body(Map.of("error", "You are not assigned to this project."));
        }
        String oldStatus = a.getStatus().name();
        if (a.getStatus() == AssignmentStatus.ASSIGNED || a.getStatus() == AssignmentStatus.REQUIREMENT_MEETING || a.getStatus() == AssignmentStatus.REQUIREMENT_CONFIRMED) {
            a.setStatus(AssignmentStatus.IN_PROGRESS);
            a.setUpdatedAt(Instant.now());
            assignmentRepository.save(a);
            activityRepository.save(AssignmentActivity.builder()
                    .assignmentId(a.getId())
                    .actorId(expert.getId())
                    .action("WORK_STARTED")
                    .oldStatus(oldStatus)
                    .newStatus(a.getStatus().name())
                    .description("Expert " + expert.getName() + " started working on the assignment.")
                    .createdAt(Instant.now())
                    .build());
        }
        return ResponseEntity.ok(Map.of("status", a.getStatus().name()));
    }

    private boolean isLiveNow(Meeting m, Instant now) {
        if (m.getStatus() == MeetingStatus.LIVE) return true;
        if (m.getStatus() != MeetingStatus.SCHEDULED && m.getStatus() != MeetingStatus.UPCOMING) return false;
        if (m.getScheduledAt() == null) return false;
        int dur = m.getDurationMinutes() != null ? m.getDurationMinutes() : 45;
        return !now.isBefore(m.getScheduledAt()) && now.isBefore(m.getScheduledAt().plusSeconds(dur * 60L));
    }

    private boolean hasConflict(UUID expertId, UUID studentId, Instant start, int dur, UUID excludeId) {
        Instant end = start.plusSeconds(dur * 60L);
        for (Meeting ex : meetingRepository.findAll()) {
            if (excludeId != null && excludeId.equals(ex.getId())) continue;
            if (ex.getStatus() == MeetingStatus.CANCELLED || ex.getStatus() == MeetingStatus.COMPLETED || ex.getStatus() == MeetingStatus.NO_SHOW) continue;
            boolean same = (expertId != null && expertId.equals(ex.getExpertId())) || (studentId != null && studentId.equals(ex.getStudentId()));
            if (!same || ex.getScheduledAt() == null) continue;
            int exDur = ex.getDurationMinutes() != null ? ex.getDurationMinutes() : 45;
            if (start.isBefore(ex.getScheduledAt().plusSeconds(exDur * 60L)) && end.isAfter(ex.getScheduledAt())) {
                return true;
            }
        }
        return false;
    }

    private Map<String, Object> toExpertMeetingMap(Meeting m, Map<UUID, User> userMap, Map<UUID, Assignment> assignMap, Instant now) {
        User st = m.getStudentId() != null ? userMap.get(m.getStudentId()) : null;
        Assignment a = m.getAssignmentId() != null ? assignMap.get(m.getAssignmentId()) : null;
        boolean live = isLiveNow(m, now);
        String eff = live ? "LIVE" : (m.getStatus() == MeetingStatus.UPCOMING ? "SCHEDULED" : m.getStatus().name());

        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", m.getId());
        map.put("title", m.getTitle() != null && !m.getTitle().isBlank() ? m.getTitle() : m.getType().name().replace('_', ' '));
        map.put("assignmentId", m.getAssignmentId());
        map.put("assignmentTitle", a != null ? a.getTitle() : "—");
        map.put("studentId", m.getStudentId());
        map.put("studentName", st != null ? st.getName() : "—");
        map.put("type", m.getType().name());
        map.put("scheduledAt", m.getScheduledAt());
        map.put("durationMinutes", m.getDurationMinutes() != null ? m.getDurationMinutes() : 45);
        map.put("platform", m.getPlatform() != null ? m.getPlatform() : "Google Meet");
        map.put("meetingLink", m.getMeetingLink());
        map.put("effectiveStatus", eff);
        map.put("isLive", live);
        map.put("attendanceStatus", m.getAttendanceStatus());
        map.put("expertNotes", m.getExpertNotes());
        map.put("cancellationReason", m.getCancellationReason());
        return map;
    }

    @GetMapping("/meetings")
    public ResponseEntity<?> getExpertMeetings(
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String status
    ) {
        User expert = getExpertUser();
        if (expert == null) return ResponseEntity.status(401).body(Map.of("error", "Expert authentication required"));

        UUID expertId = expert.getId();
        Instant now = Instant.now();
        Map<UUID, User> userMap = userRepository.findAll().stream().collect(Collectors.toMap(User::getId, u -> u, (a, b) -> a));
        List<Assignment> myAssignments = assignmentRepository.findAll().stream()
                .filter(a -> expertId.equals(a.getExpertId()))
                .collect(Collectors.toList());
        Map<UUID, Assignment> assignMap = myAssignments.stream().collect(Collectors.toMap(Assignment::getId, a -> a, (a, b) -> a));

        List<Meeting> mine = meetingRepository.findAll().stream()
                .filter(m -> expertId.equals(m.getExpertId()))
                .collect(Collectors.toList());

        long upcomingCount = mine.stream().filter(m -> (m.getStatus() == MeetingStatus.SCHEDULED || m.getStatus() == MeetingStatus.UPCOMING) && !isLiveNow(m, now)).count();
        long liveCount = mine.stream().filter(m -> isLiveNow(m, now)).count();
        long completedCount = mine.stream().filter(m -> m.getStatus() == MeetingStatus.COMPLETED).count();

        List<Map<String, Object>> enriched = mine.stream()
                .map(m -> toExpertMeetingMap(m, userMap, assignMap, now))
                .filter(m -> {
                    if (type != null && !type.isBlank() && !"ALL".equalsIgnoreCase(type)) {
                        if (!type.equalsIgnoreCase(String.valueOf(m.get("type")))) return false;
                    }
                    if (status != null && !status.isBlank() && !"ALL".equalsIgnoreCase(status)) {
                        if (!status.equalsIgnoreCase(String.valueOf(m.get("effectiveStatus")))) return false;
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

        List<Map<String, Object>> upcomingAndLive = enriched.stream()
                .filter(m -> "SCHEDULED".equals(m.get("effectiveStatus")) || "LIVE".equals(m.get("effectiveStatus")))
                .collect(Collectors.toList());
        List<Map<String, Object>> history = enriched.stream()
                .filter(m -> !"SCHEDULED".equals(m.get("effectiveStatus")) && !"LIVE".equals(m.get("effectiveStatus")))
                .collect(Collectors.toList());

        List<Map<String, Object>> assignedProjects = myAssignments.stream().map(a -> {
            User st = a.getStudentId() != null ? userMap.get(a.getStudentId()) : null;
            Map<String, Object> pm = new LinkedHashMap<>();
            pm.put("id", a.getId());
            pm.put("title", a.getTitle());
            pm.put("studentId", a.getStudentId());
            pm.put("studentName", st != null ? st.getName() : "—");
            return pm;
        }).collect(Collectors.toList());

        return ResponseEntity.ok(Map.of(
                "upcomingAndLive", upcomingAndLive,
                "history", history,
                "assignedProjects", assignedProjects,
                "counts", Map.of("upcoming", upcomingCount, "live", liveCount, "completed", completedCount)
        ));
    }

    @PostMapping("/meetings")
    public ResponseEntity<?> createExpertMeeting(@RequestBody Map<String, Object> body) {
        User expert = getExpertUser();
        if (expert == null) return ResponseEntity.status(401).body(Map.of("error", "Expert authentication required"));

        String title = body.get("title") != null ? body.get("title").toString().trim() : "";
        String assignmentIdStr = body.get("assignmentId") != null ? body.get("assignmentId").toString().trim() : "";
        String typeStr = body.get("type") != null ? body.get("type").toString().trim() : "REQUIREMENT_DISCUSSION";
        String scheduledAtStr = body.get("scheduledAt") != null ? body.get("scheduledAt").toString().trim() : "";
        String platform = body.get("platform") != null ? body.get("platform").toString().trim() : "Google Meet";
        String purpose = body.get("purpose") != null ? body.get("purpose").toString().trim() : "";
        String meetingLink = body.get("meetingLink") != null ? body.get("meetingLink").toString().trim() : "";
        int duration = body.get("durationMinutes") != null && !body.get("durationMinutes").toString().isBlank()
                ? Integer.parseInt(body.get("durationMinutes").toString()) : 45;

        if (title.isEmpty() || assignmentIdStr.isEmpty() || scheduledAtStr.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Title, assignment, and date/time are required."));
        }

        UUID assignmentUuid = UUID.fromString(assignmentIdStr);
        Assignment a = assignmentRepository.findById(assignmentUuid)
                .orElseThrow(() -> new RuntimeException("Assignment not found"));
        if (!expert.getId().equals(a.getExpertId())) {
            return ResponseEntity.status(403).body(Map.of("error", "You can only schedule meetings for your assigned projects."));
        }

        Instant scheduledAt = Instant.parse(scheduledAtStr);
        if (hasConflict(expert.getId(), a.getStudentId(), scheduledAt, duration, null)) {
            return ResponseEntity.badRequest().body(Map.of("error", "Scheduling conflict: overlapping meeting exists."));
        }
        if (meetingLink.isEmpty()) {
            meetingLink = "https://meet.jit.si/av-overseas-" + UUID.randomUUID().toString().substring(0, 8);
        }

        Meeting m = new Meeting();
        m.setTitle(title);
        m.setAssignmentId(a.getId());
        m.setStudentId(a.getStudentId());
        m.setExpertId(expert.getId());
        m.setType(com.avoverseas.backend.meeting.MeetingType.valueOf(typeStr));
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

        return ResponseEntity.ok(Map.of("id", m.getId(), "title", m.getTitle()));
    }

    @PutMapping("/meetings/{id}/reschedule")
    public ResponseEntity<?> rescheduleExpertMeeting(@PathVariable UUID id, @RequestBody Map<String, String> body) {
        User expert = getExpertUser();
        if (expert == null) return ResponseEntity.status(401).body(Map.of("error", "Expert authentication required"));
        Meeting m = meetingRepository.findById(id).orElseThrow(() -> new RuntimeException("Meeting not found"));
        if (!expert.getId().equals(m.getExpertId())) return ResponseEntity.status(403).body(Map.of("error", "Forbidden"));

        Instant newTime = Instant.parse(body.get("scheduledAt"));
        int dur = m.getDurationMinutes() != null ? m.getDurationMinutes() : 45;
        if (hasConflict(expert.getId(), m.getStudentId(), newTime, dur, id)) {
            return ResponseEntity.badRequest().body(Map.of("error", "Scheduling conflict with another meeting."));
        }
        m.setScheduledAt(newTime);
        m.setStatus(MeetingStatus.SCHEDULED);
        m.setUpdatedAt(Instant.now());
        meetingRepository.save(m);
        return ResponseEntity.ok(Map.of("status", "SCHEDULED"));
    }

    @PutMapping("/meetings/{id}/cancel")
    public ResponseEntity<?> cancelExpertMeeting(@PathVariable UUID id, @RequestBody Map<String, String> body) {
        User expert = getExpertUser();
        if (expert == null) return ResponseEntity.status(401).body(Map.of("error", "Expert authentication required"));
        Meeting m = meetingRepository.findById(id).orElseThrow(() -> new RuntimeException("Meeting not found"));
        if (!expert.getId().equals(m.getExpertId())) return ResponseEntity.status(403).body(Map.of("error", "Forbidden"));

        String reason = body.get("reason") != null ? body.get("reason").trim() : "";
        if (reason.isEmpty()) return ResponseEntity.badRequest().body(Map.of("error", "Cancellation reason is required."));
        m.setStatus(MeetingStatus.CANCELLED);
        m.setCancellationReason(reason);
        m.setUpdatedAt(Instant.now());
        meetingRepository.save(m);
        return ResponseEntity.ok(Map.of("status", "CANCELLED"));
    }

    @PutMapping("/meetings/{id}/complete")
    public ResponseEntity<?> completeExpertMeeting(@PathVariable UUID id, @RequestBody Map<String, String> body) {
        User expert = getExpertUser();
        if (expert == null) return ResponseEntity.status(401).body(Map.of("error", "Expert authentication required"));
        Meeting m = meetingRepository.findById(id).orElseThrow(() -> new RuntimeException("Meeting not found"));
        if (!expert.getId().equals(m.getExpertId())) return ResponseEntity.status(403).body(Map.of("error", "Forbidden"));

        m.setStatus(MeetingStatus.COMPLETED);
        m.setAttendanceStatus(body.getOrDefault("attendanceStatus", "ATTENDED"));
        if (body.get("notes") != null) m.setExpertNotes(body.get("notes"));
        m.setUpdatedAt(Instant.now());
        meetingRepository.save(m);
        return ResponseEntity.ok(Map.of("status", "COMPLETED"));
    }

    @GetMapping("/conversations")
    public ResponseEntity<?> getExpertConversations() {
        User expert = getExpertUser();
        if (expert == null) return ResponseEntity.status(401).body(Map.of("error", "Expert authentication required"));

        UUID expertId = expert.getId();
        Map<UUID, User> userMap = userRepository.findAll().stream()
                .collect(Collectors.toMap(User::getId, u -> u, (a, b) -> a));

        List<Assignment> mine = assignmentRepository.findAll().stream()
                .filter(a -> expertId.equals(a.getExpertId()))
                .collect(Collectors.toList());

        long totalUnread = 0;
        List<Map<String, Object>> items = new ArrayList<>();
        for (Assignment a : mine) {
            var msgs = chatMessageRepository.findByAssignmentIdOrderByCreatedAtAsc(a.getId());
            long unread = msgs.stream()
                    .filter(m -> !Boolean.TRUE.equals(m.getIsRead()) && expertId.equals(m.getReceiverId()))
                    .count();
            totalUnread += unread;
            Instant lastActivity = msgs.isEmpty() ? null : msgs.get(msgs.size() - 1).getCreatedAt();
            String lastPreview = msgs.isEmpty() ? null : msgs.get(msgs.size() - 1).getMessageText();
            if (lastPreview != null && lastPreview.length() > 64) {
                lastPreview = lastPreview.substring(0, 61) + "...";
            }

            User st = a.getStudentId() != null ? userMap.get(a.getStudentId()) : null;
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("id", a.getId());
            row.put("studentId", a.getStudentId());
            row.put("studentName", st != null ? st.getName() : "—");
            row.put("expertId", a.getExpertId());
            row.put("subject", a.getSubject());
            row.put("title", a.getTitle());
            row.put("universityName", a.getUniversityName());
            row.put("status", a.getStatus().name());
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

    private Map<String, Object> buildProfileResponse(User expert) {
        List<String> missing = new ArrayList<>();
        int total = 6;
        int filled = 0;
        if (expert.getName() != null && !expert.getName().isBlank()) filled++; else missing.add("Full Name");
        if (expert.getPhoneNumber() != null && !expert.getPhoneNumber().isBlank()) filled++; else missing.add("Phone Number");
        if (expert.getQualifications() != null && !expert.getQualifications().isBlank()) filled++; else missing.add("Qualifications");
        if (expert.getYearsOfExperience() != null) filled++; else missing.add("Years of Experience");
        if (expert.getSpecialization() != null && !expert.getSpecialization().isBlank()) filled++; else missing.add("Specialization");
        if (expert.getBio() != null && !expert.getBio().isBlank()) filled++; else missing.add("Professional Bio");

        Map<String, Object> completeness = new LinkedHashMap<>();
        completeness.put("filled", filled);
        completeness.put("total", total);
        completeness.put("percentage", (int) Math.round((filled * 100.0) / total));
        completeness.put("missingFields", missing);

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("id", expert.getId());
        res.put("name", expert.getName());
        res.put("email", expert.getEmail());
        res.put("role", expert.getRole().name());
        res.put("active", expert.getActive());
        res.put("createdAt", expert.getCreatedAt());
        res.put("phoneNumber", expert.getPhoneNumber());
        res.put("qualifications", expert.getQualifications());
        res.put("yearsOfExperience", expert.getYearsOfExperience());
        res.put("specialization", expert.getSpecialization());
        res.put("bio", expert.getBio());
        res.put("availabilityStatus", expert.getAvailabilityStatus());
        res.put("completeness", completeness);
        return res;
    }

    @GetMapping("/profile")
    public ResponseEntity<?> getExpertProfile() {
        User expert = getExpertUser();
        if (expert == null) return ResponseEntity.status(401).body(Map.of("error", "Expert authentication required"));
        return ResponseEntity.ok(buildProfileResponse(expert));
    }

    @PutMapping("/profile")
    public ResponseEntity<?> updateExpertProfile(@RequestBody Map<String, Object> body) {
        User expert = getExpertUser();
        if (expert == null) return ResponseEntity.status(401).body(Map.of("error", "Expert authentication required"));

        if (body.get("name") != null && !body.get("name").toString().isBlank()) {
            expert.setName(body.get("name").toString().trim());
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
        return ResponseEntity.ok(buildProfileResponse(expert));
    }

    @PutMapping("/profile/password")
    public ResponseEntity<?> changeExpertPassword(@RequestBody Map<String, String> body) {
        User expert = getExpertUser();
        if (expert == null) return ResponseEntity.status(401).body(Map.of("error", "Expert authentication required"));

        String currentPassword = body.get("currentPassword") != null ? body.get("currentPassword") : "";
        String newPassword = body.get("newPassword") != null ? body.get("newPassword") : "";

        if (!passwordEncoder.matches(currentPassword, expert.getPasswordHash())) {
            return ResponseEntity.badRequest().body(Map.of("error", "Current password is incorrect."));
        }
        if (newPassword.length() < 6) {
            return ResponseEntity.badRequest().body(Map.of("error", "New password must be at least 6 characters."));
        }
        expert.setPasswordHash(passwordEncoder.encode(newPassword));
        userRepository.save(expert);
        return ResponseEntity.ok(Map.of("message", "Password updated successfully."));
    }

    private void ensureAvailabilityTables() {
        jdbcTemplate.execute("CREATE TABLE IF NOT EXISTS expert_availability_configs (expert_id VARCHAR(64) PRIMARY KEY, timezone VARCHAR(64) NOT NULL, weekly_json TEXT NOT NULL, preferences_json TEXT NOT NULL, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)");
        jdbcTemplate.execute("CREATE TABLE IF NOT EXISTS expert_availability_exceptions (id BIGINT AUTO_INCREMENT PRIMARY KEY, expert_id VARCHAR(64) NOT NULL, exception_date VARCHAR(20) NOT NULL, reason VARCHAR(255), unavailable BOOLEAN DEFAULT TRUE, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)");
    }

    private Map<String, Object> defaultWeeklySchedule() {
        Map<String, Object> weekly = new LinkedHashMap<>();
        for (String day : List.of("Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday")) {
            boolean enabled = List.of("Monday", "Tuesday", "Wednesday").contains(day);
            Map<String, Object> dayCfg = new LinkedHashMap<>();
            dayCfg.put("enabled", enabled);
            List<Map<String, String>> slots = new ArrayList<>();
            if (enabled) {
                slots.add(Map.of("start", "10:00", "end", "16:00"));
            }
            dayCfg.put("slots", slots);
            weekly.put(day, dayCfg);
        }
        return weekly;
    }

    private Map<String, Object> defaultMeetingPreferences() {
        Map<String, Object> prefs = new LinkedHashMap<>();
        prefs.put("defaultDurationMinutes", 45);
        prefs.put("minNoticeHours", 4);
        prefs.put("bufferMinutes", 15);
        prefs.put("maxPerDay", 5);
        prefs.put("bookingHorizonDays", 14);
        return prefs;
    }

    @GetMapping("/availability")
    public ResponseEntity<?> getExpertAvailability() {
        User expert = getExpertUser();
        if (expert == null) return ResponseEntity.status(401).body(Map.of("error", "Expert authentication required"));
        ensureAvailabilityTables();

        String timezone = "Asia/Kolkata";
        Map<String, Object> weekly = defaultWeeklySchedule();
        Map<String, Object> preferences = defaultMeetingPreferences();
        var mapper = new com.fasterxml.jackson.databind.ObjectMapper();

        var rows = jdbcTemplate.queryForList(
                "SELECT timezone, weekly_json, preferences_json FROM expert_availability_configs WHERE expert_id = ?",
                expert.getId().toString()
        );
        if (!rows.isEmpty()) {
            var r = rows.get(0);
            if (r.get("timezone") != null) timezone = String.valueOf(r.get("timezone"));
            try {
                @SuppressWarnings("unchecked")
                Map<String, Object> w = mapper.readValue(String.valueOf(r.get("weekly_json")), Map.class);
                weekly = w;
                @SuppressWarnings("unchecked")
                Map<String, Object> p = mapper.readValue(String.valueOf(r.get("preferences_json")), Map.class);
                preferences = p;
            } catch (Exception ignored) {
            }
        }

        var exceptions = jdbcTemplate.queryForList(
                "SELECT id, exception_date, reason, unavailable FROM expert_availability_exceptions WHERE expert_id = ? ORDER BY exception_date ASC",
                expert.getId().toString()
        );

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("timezone", timezone);
        res.put("weekly", weekly);
        res.put("preferences", preferences);
        res.put("exceptions", exceptions);
        return ResponseEntity.ok(res);
    }

    @PutMapping("/availability")
    public ResponseEntity<?> saveExpertAvailability(@RequestBody Map<String, Object> body) {
        User expert = getExpertUser();
        if (expert == null) return ResponseEntity.status(401).body(Map.of("error", "Expert authentication required"));
        ensureAvailabilityTables();

        String timezone = body.get("timezone") != null ? body.get("timezone").toString().trim() : "Asia/Kolkata";
        Object weeklyObj = body.get("weekly");
        Object prefsObj = body.get("preferences");

        if (weeklyObj instanceof Map<?, ?> weeklyMap) {
            for (var entry : weeklyMap.entrySet()) {
                if (entry.getValue() instanceof Map<?, ?> dayCfg && Boolean.TRUE.equals(dayCfg.get("enabled"))) {
                    if (dayCfg.get("slots") instanceof List<?> slots) {
                        List<int[]> ranges = new ArrayList<>();
                        for (Object sObj : slots) {
                            if (sObj instanceof Map<?, ?> sMap) {
                                String start = String.valueOf(sMap.get("start"));
                                String end = String.valueOf(sMap.get("end"));
                                int sMin = toMinutes(start);
                                int eMin = toMinutes(end);
                                if (sMin >= eMin) {
                                    return ResponseEntity.badRequest().body(Map.of("error", "Invalid time range on " + entry.getKey() + ": start must be before end."));
                                }
                                for (int[] prev : ranges) {
                                    if (sMin < prev[1] && eMin > prev[0]) {
                                        return ResponseEntity.badRequest().body(Map.of("error", "Overlapping availability slots on " + entry.getKey() + "."));
                                    }
                                }
                                ranges.add(new int[]{sMin, eMin});
                            }
                        }
                    }
                }
            }
        }

        try {
            var mapper = new com.fasterxml.jackson.databind.ObjectMapper();
            String weeklyJson = mapper.writeValueAsString(weeklyObj != null ? weeklyObj : defaultWeeklySchedule());
            String prefsJson = mapper.writeValueAsString(prefsObj != null ? prefsObj : defaultMeetingPreferences());
            jdbcTemplate.update(
                    "INSERT INTO expert_availability_configs (expert_id, timezone, weekly_json, preferences_json, updated_at) VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP) " +
                            "ON DUPLICATE KEY UPDATE timezone = VALUES(timezone), weekly_json = VALUES(weekly_json), preferences_json = VALUES(preferences_json), updated_at = CURRENT_TIMESTAMP",
                    expert.getId().toString(), timezone, weeklyJson, prefsJson
            );
            return ResponseEntity.ok(Map.of("message", "Availability saved."));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(Map.of("error", "Failed to save availability."));
        }
    }

    private int toMinutes(String hhmm) {
        String[] parts = hhmm.split(":");
        return Integer.parseInt(parts[0]) * 60 + Integer.parseInt(parts[1]);
    }

    @PostMapping("/availability/exceptions")
    public ResponseEntity<?> addAvailabilityException(@RequestBody Map<String, Object> body) {
        User expert = getExpertUser();
        if (expert == null) return ResponseEntity.status(401).body(Map.of("error", "Expert authentication required"));
        ensureAvailabilityTables();

        String date = body.get("exceptionDate") != null ? body.get("exceptionDate").toString().trim() : "";
        String reason = body.get("reason") != null ? body.get("reason").toString().trim() : "Unavailable";
        if (date.isEmpty()) return ResponseEntity.badRequest().body(Map.of("error", "Date is required."));

        jdbcTemplate.update(
                "INSERT INTO expert_availability_exceptions (expert_id, exception_date, reason, unavailable) VALUES (?, ?, ?, TRUE)",
                expert.getId().toString(), date, reason
        );
        return ResponseEntity.ok(Map.of("message", "Date override added."));
    }

    @DeleteMapping("/availability/exceptions/{id}")
    public ResponseEntity<?> deleteAvailabilityException(@PathVariable Long id) {
        User expert = getExpertUser();
        if (expert == null) return ResponseEntity.status(401).body(Map.of("error", "Expert authentication required"));
        ensureAvailabilityTables();
        jdbcTemplate.update(
                "DELETE FROM expert_availability_exceptions WHERE id = ? AND expert_id = ?",
                id, expert.getId().toString()
        );
        return ResponseEntity.ok(Map.of("message", "Removed."));
    }
}
