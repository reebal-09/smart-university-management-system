package com.university.universitymanagement.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailNotificationService {

    private final ObjectProvider<JavaMailSender> mailSenderProvider;

    @Value("${app.email.enabled:false}")
    private boolean emailEnabled;

    @Value("${spring.mail.username:}")
    private String fromAddress;

    public void sendNotification(String to, String subject, String body) {
        if (!StringUtils.hasText(to)) {
            log.warn("Email notification skipped because recipient is empty. Subject={}", subject);
            return;
        }

        if (!emailEnabled) {
            log.info("Email disabled. Simulated email to={} subject={} body={}", to, subject, body);
            return;
        }

        JavaMailSender mailSender = mailSenderProvider.getIfAvailable();
        if (mailSender == null) {
            log.warn("Email enabled but JavaMailSender is not available. Email to={} was not sent.", to);
            return;
        }

        try {
            SimpleMailMessage message = new SimpleMailMessage();
            if (StringUtils.hasText(fromAddress)) {
                message.setFrom(fromAddress);
            }
            message.setTo(to);
            message.setSubject(subject);
            message.setText(body);
            mailSender.send(message);
            log.info("Email sent to={} subject={}", to, subject);
        } catch (Exception ex) {
            log.warn("Email could not be sent to={} subject={}: {}", to, subject, ex.getMessage());
        }
    }
}
