package com.avoverseas.backend.assignment;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "assignments")
public class Assignment {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "student_id", nullable = false)
    private UUID studentId;

    @Column(name = "expert_id")
    private UUID expertId;

    @Column(nullable = false)
    private String title;

    @Column(name = "university_name")
    private String universityName;

    @Column(nullable = false)
    private String subject;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(columnDefinition = "TEXT")
    private String instructions;

    @Column(nullable = false)
    private Instant deadline;

    @Column(name = "word_count")
    private Integer wordCount;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private AssignmentStatus status;

    @Column(name = "payment_percentage")
    private Integer paymentPercentage;

    @Column(name = "paid_amount")
    private BigDecimal paidAmount;

    @Column(nullable = false)
    private Instant createdAt;

    @Column(nullable = false)
    private Instant updatedAt;

    @Column(name = "priority")
    private String priority = "MEDIUM";

    @Column(name = "admin_flagged")
    private Boolean adminFlagged = false;

    public String getPriority() { return priority == null ? "MEDIUM" : priority; }
    public void setPriority(String priority) { this.priority = priority; }
    public Boolean getAdminFlagged() { return adminFlagged != null && adminFlagged; }
    public void setAdminFlagged(Boolean adminFlagged) { this.adminFlagged = adminFlagged; }

    public Assignment() {
    }

    public Assignment(UUID id, UUID studentId, UUID expertId, String title, String universityName, String subject, String description, String instructions, Instant deadline, Integer wordCount, AssignmentStatus status, Integer paymentPercentage, BigDecimal paidAmount, Instant createdAt, Instant updatedAt) {
        this.id = id;
        this.studentId = studentId;
        this.expertId = expertId;
        this.title = title;
        this.universityName = universityName;
        this.subject = subject;
        this.description = description;
        this.instructions = instructions;
        this.deadline = deadline;
        this.wordCount = wordCount;
        this.status = status;
        this.paymentPercentage = paymentPercentage;
        this.paidAmount = paidAmount;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public UUID getStudentId() {
        return studentId;
    }

    public void setStudentId(UUID studentId) {
        this.studentId = studentId;
    }

    public UUID getExpertId() {
        return expertId;
    }

    public void setExpertId(UUID expertId) {
        this.expertId = expertId;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getUniversityName() {
        return universityName;
    }

    public void setUniversityName(String universityName) {
        this.universityName = universityName;
    }

    public String getSubject() {
        return subject;
    }

    public void setSubject(String subject) {
        this.subject = subject;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getInstructions() {
        return instructions;
    }

    public void setInstructions(String instructions) {
        this.instructions = instructions;
    }

    public Instant getDeadline() {
        return deadline;
    }

    public void setDeadline(Instant deadline) {
        this.deadline = deadline;
    }

    public Integer getWordCount() {
        return wordCount;
    }

    public void setWordCount(Integer wordCount) {
        this.wordCount = wordCount;
    }

    public AssignmentStatus getStatus() {
        return status;
    }

    public void setStatus(AssignmentStatus status) {
        this.status = status;
    }

    public Integer getPaymentPercentage() {
        return paymentPercentage;
    }

    public void setPaymentPercentage(Integer paymentPercentage) {
        this.paymentPercentage = paymentPercentage;
    }

    public BigDecimal getPaidAmount() {
        return paidAmount;
    }

    public void setPaidAmount(BigDecimal paidAmount) {
        this.paidAmount = paidAmount;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(Instant updatedAt) {
        this.updatedAt = updatedAt;
    }

    public static AssignmentBuilder builder() {
        return new AssignmentBuilder();
    }

    public static class AssignmentBuilder {
        private UUID id;
        private UUID studentId;
        private UUID expertId;
        private String title;
        private String universityName;
        private String subject;
        private String description;
        private String instructions;
        private Instant deadline;
        private Integer wordCount;
        private AssignmentStatus status;
        private Integer paymentPercentage;
        private BigDecimal paidAmount;
        private Instant createdAt;
        private Instant updatedAt;

        AssignmentBuilder() {
        }

        public AssignmentBuilder id(UUID id) {
            this.id = id;
            return this;
        }

        public AssignmentBuilder studentId(UUID studentId) {
            this.studentId = studentId;
            return this;
        }

        public AssignmentBuilder expertId(UUID expertId) {
            this.expertId = expertId;
            return this;
        }

        public AssignmentBuilder title(String title) {
            this.title = title;
            return this;
        }

        public AssignmentBuilder universityName(String universityName) {
            this.universityName = universityName;
            return this;
        }

        public AssignmentBuilder subject(String subject) {
            this.subject = subject;
            return this;
        }

        public AssignmentBuilder description(String description) {
            this.description = description;
            return this;
        }

        public AssignmentBuilder instructions(String instructions) {
            this.instructions = instructions;
            return this;
        }

        public AssignmentBuilder deadline(Instant deadline) {
            this.deadline = deadline;
            return this;
        }

        public AssignmentBuilder wordCount(Integer wordCount) {
            this.wordCount = wordCount;
            return this;
        }

        public AssignmentBuilder status(AssignmentStatus status) {
            this.status = status;
            return this;
        }

        public AssignmentBuilder paymentPercentage(Integer paymentPercentage) {
            this.paymentPercentage = paymentPercentage;
            return this;
        }

        public AssignmentBuilder paidAmount(BigDecimal paidAmount) {
            this.paidAmount = paidAmount;
            return this;
        }

        public AssignmentBuilder createdAt(Instant createdAt) {
            this.createdAt = createdAt;
            return this;
        }

        public AssignmentBuilder updatedAt(Instant updatedAt) {
            this.updatedAt = updatedAt;
            return this;
        }

        public Assignment build() {
            return new Assignment(id, studentId, expertId, title, universityName, subject, description, instructions, deadline, wordCount, status, paymentPercentage, paidAmount, createdAt, updatedAt);
        }
    }
}
