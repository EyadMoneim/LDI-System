package com.ldi.eventms.notification.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;

/**
 * Service for sending emails. Currently uses a mock implementation
 * as the email provider has not been configured.
 */
@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);
    private final JavaMailSender mailSender;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public void sendQrCodeEmail(String toEmail, String participantName, byte[] qrCodeImage) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            
            helper.setFrom("mohamed1742006ahmedd@gmail.com");
            helper.setTo(toEmail);
            helper.setSubject("Event Registration & QR Code");
            
            String body = String.format("Dear %s,\n\nYour registration is complete. Your personal QR code is attached to this email. Please present this QR code at the event for check-in and access to meals and activities.\n\nBest regards,\nEvent Team", participantName);
            helper.setText(body);
            
            if (qrCodeImage != null && qrCodeImage.length > 0) {
                helper.addAttachment("qr-code.png", new ByteArrayResource(qrCodeImage));
            }
            
            mailSender.send(message);
            log.info("Email sent successfully to {}", toEmail);
        } catch (MessagingException e) {
            log.error("Failed to send email to {}", toEmail, e);
        } catch (Exception e) {
            log.error("Unexpected error sending email", e);
        }
    }
}
