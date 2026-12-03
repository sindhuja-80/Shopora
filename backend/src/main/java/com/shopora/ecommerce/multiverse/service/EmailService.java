package com.shopora.ecommerce.multiverse.service;

import com.shopora.ecommerce.multiverse.exception.OtpMailConfigurationException;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailAuthenticationException;
import org.springframework.mail.MailException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class EmailService {
    private static final Logger logger = LoggerFactory.getLogger(EmailService.class);

    private final JavaMailSender javaMailSender;

    @Value("${spring.mail.username:}")
    private String mailUsername;

    @Value("${spring.mail.password:}")
    private String mailPassword;

    public void sendVerificationOtpEmail(String userEmail,String otp,String subject,String text) throws MessagingException {
        if (mailUsername.isBlank() || mailPassword.isBlank()) {
            logger.error("OTP email is not configured: MAIL_USERNAME and MAIL_PASSWORD are required.");
            throw new OtpMailConfigurationException();
        }

        try {
            MimeMessage mimeMessage=javaMailSender.createMimeMessage();
            MimeMessageHelper mimeMessageHelper=new MimeMessageHelper(mimeMessage,"utf-8");
            mimeMessageHelper.setSubject(subject);
            mimeMessageHelper.setText(text);
            mimeMessageHelper.setTo(userEmail);
            javaMailSender.send(mimeMessage);
        } catch (MailAuthenticationException exception) {
            logger.error("SMTP authentication failed while sending OTP. Verify MAIL_USERNAME and the provider app password.");
            throw exception;
        } catch (MailException exception) {
            logger.error("SMTP delivery failed while sending OTP: {}", exception.getClass().getSimpleName());
            throw exception;
        } catch (MessagingException exception) {
            logger.error("Could not prepare OTP email: {}", exception.getClass().getSimpleName());
            throw exception;
        }
    }
}
