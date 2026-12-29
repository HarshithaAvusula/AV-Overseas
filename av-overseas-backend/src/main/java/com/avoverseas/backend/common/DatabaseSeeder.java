package com.avoverseas.backend.common;

import com.avoverseas.backend.assignment.Assignment;
import com.avoverseas.backend.assignment.AssignmentRepository;
import com.avoverseas.backend.assignment.AssignmentStatus;
import com.avoverseas.backend.user.User;
import com.avoverseas.backend.user.UserRepository;
import com.avoverseas.backend.user.UserRole;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.temporal.ChronoUnit;

@Component
public class DatabaseSeeder implements CommandLineRunner {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AssignmentRepository assignmentRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        try {
            jdbcTemplate.execute("ALTER TABLE meetings ALTER COLUMN status VARCHAR(50)");
        } catch (Exception ignored) {}
        try {
            jdbcTemplate.execute("ALTER TABLE meetings ALTER COLUMN type VARCHAR(50)");
        } catch (Exception ignored) {}
        try {
            jdbcTemplate.execute("ALTER TABLE meetings ALTER COLUMN assignment_id DROP NOT NULL");
        } catch (Exception ignored) {}

        if (userRepository.count() == 0) {
            Instant now = Instant.now();

            User admin = new User(null, "AV Admin", "admin@avoverseas.com",
                    passwordEncoder.encode("admin123"), UserRole.ADMIN, now);
            userRepository.save(admin);

            User expert1 = new User(null, "Dr. Aarav Mehta", "expert@avoverseas.com",
                    passwordEncoder.encode("expert123"), UserRole.EXPERT, now);
            User expert2 = new User(null, "Priya Nair", "priya.expert@avoverseas.com",
                    passwordEncoder.encode("expert123"), UserRole.EXPERT, now);
            expert1 = userRepository.save(expert1);
            expert2 = userRepository.save(expert2);

            User student1 = new User(null, "Ananya Sharma", "student@avoverseas.com",
                    passwordEncoder.encode("student123"), UserRole.STUDENT, now);
            User student2 = new User(null, "Rahul Verma", "rahul.student@avoverseas.com",
                    passwordEncoder.encode("student123"), UserRole.STUDENT, now);
            student1 = userRepository.save(student1);
            student2 = userRepository.save(student2);

            if (assignmentRepository.count() == 0) {
                assignmentRepository.save(new Assignment(
                        null, student1.getId(), expert1.getId(),
                        "Spring Boot Microservices Architecture",
                        "University of Toronto", "Computer Science",
                        "Build and document a scalable microservices backend with JWT authentication.",
                        "Include architecture diagram and REST API docs.",
                        now.plus(7, ChronoUnit.DAYS), 2500,
                        AssignmentStatus.IN_PROGRESS, 50, new BigDecimal("2500.00"), now, now
                ));

                assignmentRepository.save(new Assignment(
                        null, student1.getId(), expert2.getId(),
                        "MS Computer Science SOP Review",
                        "TU Munich", "Study Abroad",
                        "Statement of Purpose review and narrative structuring for MS CS.",
                        "Focus on research projects and career goals.",
                        now.plus(4, ChronoUnit.DAYS), 1000,
                        AssignmentStatus.ASSIGNED, 100, new BigDecimal("1999.00"), now, now
                ));

                assignmentRepository.save(new Assignment(
                        null, student2.getId(), expert1.getId(),
                        "PyTorch NLP Sentiment Classifier",
                        "Arizona State University", "Data Science & AI",
                        "Train and evaluate a transformer-based sentiment analysis model.",
                        "Provide clean Jupyter notebook and accuracy report.",
                        now.plus(10, ChronoUnit.DAYS), 3000,
                        AssignmentStatus.COMPLETED, 100, new BigDecimal("3500.00"), now, now
                ));
            }
        }
    }
}
