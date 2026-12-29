package com.avoverseas.backend.common;

import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);

    @Autowired(required = false)
    private JavaMailSender mailSender;

    @Value("${google.calendar.organizer.email:ifly0094@gmail.com}")
    private String fromEmail;

    @Value("${app.admin.cc.email:admin@avoverseas.com}")
    private String defaultAdminCc;

    @Async
    public void sendEmail(String to, String cc, String subject, String htmlBody) {
        if (mailSender == null) {
            log.info("[EmailService] JavaMailSender not configured. Would send to={}, cc={}, subject={}", to, cc, subject);
            return;
        }
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(fromEmail);
            if (to != null && !to.isBlank()) {
                helper.setTo(to);
            }
            if (cc != null && !cc.isBlank()) {
                helper.setCc(cc.split(","));
            }
            helper.setSubject(subject);
            helper.setText(htmlBody, true);
            mailSender.send(message);
            log.info("[EmailService] Sent email to={}, cc={}, subject={}", to, cc, subject);
        } catch (Exception e) {
            log.warn("[EmailService] Failed to send email to={}: {}", to, e.getMessage());
        }
    }

    public void sendRegistrationSuccessEmail(String to, String name, String role) {
        String subject = "Welcome to AV Overseas — Registration Successful";
        String body = "<p>Hi <strong>" + name + "</strong>,</p>"
                + "<p>Your <strong>" + role + "</strong> account on <strong>AV Overseas</strong> has been created successfully.</p>"
                + "<p>You can now sign in and access your workspace.</p>"
                + "<p>Best regards,<br/>AV Overseas Team</p>";
        sendEmail(to, null, subject, body);
    }

    public void sendMeetingScheduledEmail(String studentEmail, String expertEmail, String adminCc,
                                          String title, String scheduledAt, String platform, String meetingLink) {
        String ccList = (expertEmail != null ? expertEmail : "")
                + ((adminCc != null && !adminCc.isBlank()) ? "," + adminCc : "," + defaultAdminCc);
        String subject = "Meeting Scheduled: " + title;
        String body = "<p>A mentorship meeting has been scheduled on <strong>AV Overseas</strong>:</p>"
                + "<ul>"
                + "<li><strong>Topic:</strong> " + title + "</li>"
                + "<li><strong>When:</strong> " + scheduledAt + "</li>"
                + "<li><strong>Platform:</strong> " + platform + "</li>"
                + (meetingLink != null && !meetingLink.isBlank()
                    ? "<li><strong>Join Link:</strong> <a href=\"" + meetingLink + "\">" + meetingLink + "</a></li>"
                    : "")
                + "</ul>"
                + "<p>Admin has been CC'd on this invitation.</p>";
        sendEmail(studentEmail, ccList, subject, body);
    }

    public void sendActionNotificationEmail(String to, String title, String message) {
        String subject = "AV Overseas Notification: " + title;
        String body = "<p><strong>" + title + "</strong></p>"
                + "<p>" + message + "</p>"
                + "<p>Sign in to AV Overseas to view details.</p>";
        sendEmail(to, null, subject, body);
    }
}
