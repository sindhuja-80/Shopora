package com.shopora.ecommerce.multiverse.service;

import com.shopora.ecommerce.multiverse.exception.OtpMailConfigurationException;
import com.shopora.ecommerce.multiverse.exception.OtpEmailSandboxException;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailAuthenticationException;
import org.springframework.mail.MailException;
import org.springframework.mail.MailSendException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.client.HttpStatusCodeException;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class EmailService {
    private static final Logger logger = LoggerFactory.getLogger(EmailService.class);

    private final JavaMailSender javaMailSender;
    private final RestTemplate restTemplate;

    @Value("${spring.mail.username:}")
    private String mailUsername;

    @Value("${spring.mail.password:}")
    private String mailPassword;

    @Value("${RESEND_API_KEY:}")
    private String resendApiKey;

    @Value("${RESEND_FROM_EMAIL:onboarding@resend.dev}")
    private String resendFromEmail;

    @Value("${BREVO_API_KEY:}")
    private String brevoApiKey;

    @Value("${BREVO_SENDER_EMAIL:}")
    private String brevoSenderEmail;

    private void sendWithBrevo(String userEmail, String subject, String text) {
        HttpHeaders headers = new HttpHeaders();
        headers.set("api-key", brevoApiKey.trim());
        headers.setContentType(MediaType.APPLICATION_JSON);
        Map<String, Object> body = Map.of(
                "sender", Map.of("name", "Shopora", "email", brevoSenderEmail.trim()),
                "to", List.of(Map.of("email", userEmail)),
                "subject", subject,
                "textContent", text
        );
        try {
            restTemplate.postForEntity("https://api.brevo.com/v3/smtp/email",
                    new HttpEntity<>(body, headers), String.class);
        } catch (HttpStatusCodeException exception) {
            logger.error("Brevo rejected email delivery: HTTP {} - {}",
                    exception.getStatusCode().value(), exception.getResponseBodyAsString());
            throw new MailSendException("Brevo rejected email delivery");
        } catch (RestClientException exception) {
            logger.error("Brevo delivery failed: {}", exception.getMostSpecificCause().getMessage());
            throw new MailSendException("Brevo delivery failed");
        }
    }

    public void sendVerificationOtpEmail(String userEmail,String otp,String subject,String text) throws MessagingException {
        if (!brevoApiKey.isBlank()) {
            if (brevoSenderEmail.isBlank()) {
                logger.error("Brevo sender email is not configured");
                throw new MailSendException("Brevo sender email is not configured");
            }
            sendWithBrevo(userEmail, subject, text);
            return;
        }
        if (!resendApiKey.isBlank()) {
            try {
                HttpHeaders headers = new HttpHeaders();
                headers.setBearerAuth(resendApiKey);
                headers.setContentType(MediaType.APPLICATION_JSON);

                Map<String, Object> body = Map.of(
                        "from", "Shopora <" + resendFromEmail + ">",
                        "to", List.of(userEmail),
                        "subject", subject,
                        "html", "<p>" + text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace("\n", "<br>") + "</p>"
                );

                var response = restTemplate.postForEntity(
                        "https://api.resend.com/emails",
                        new HttpEntity<>(body, headers),
                        Map.class
                );
                if (response.getStatusCode().is2xxSuccessful()) {
                    return;
                }
                logger.error("Resend API rejected email delivery: HTTP {}", response.getStatusCode().value());
            } catch (HttpStatusCodeException exception) {
                String responseBody = exception.getResponseBodyAsString();
                logger.error(
                        "Resend API rejected email delivery: HTTP {} - {}",
                        exception.getStatusCode().value(),
                        responseBody
                );
                if (
                        (exception.getStatusCode().value() == 403
                                || exception.getStatusCode().value() == 422)
                                && (
                                        responseBody.toLowerCase().contains("sandbox")
                                                || responseBody.toLowerCase().contains("testing")
                                                || responseBody.toLowerCase().contains("not verified")
                                                || responseBody.toLowerCase().contains("only")
                                )
                ) {
                    throw new OtpEmailSandboxException();
                }
            } catch (RestClientException exception) {
                logger.error("Resend API delivery failed: {}", exception.getMostSpecificCause().getMessage());
            }
        }

        if (mailUsername.isBlank() || mailPassword.isBlank()) {
            logger.error("OTP email is not configured: MAIL_USERNAME and MAIL_PASSWORD are required.");
            throw new OtpMailConfigurationException();
        }

        try {
            MimeMessage mimeMessage=javaMailSender.createMimeMessage();
            MimeMessageHelper mimeMessageHelper=new MimeMessageHelper(mimeMessage,"utf-8");
            mimeMessageHelper.setFrom(mailUsername);
            mimeMessageHelper.setSubject(subject);
            mimeMessageHelper.setText(text);
            mimeMessageHelper.setTo(userEmail);
            javaMailSender.send(mimeMessage);
        } catch (MailAuthenticationException exception) {
            logger.error("SMTP authentication failed while sending OTP: {}", exception.getMostSpecificCause().getMessage());
            throw exception;
        } catch (MailException exception) {
            logger.error(
                    "SMTP delivery failed while sending OTP: {} - {}",
                    exception.getClass().getSimpleName(),
                    exception.getMostSpecificCause().getMessage()
            );
            throw exception;
        } catch (MessagingException exception) {
            logger.error("Could not prepare OTP email: {}", exception.getClass().getSimpleName());
            throw exception;
        }
    }
}
