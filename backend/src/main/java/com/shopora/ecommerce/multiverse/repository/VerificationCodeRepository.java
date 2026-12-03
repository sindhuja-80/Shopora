package com.shopora.ecommerce.multiverse.repository;

import com.shopora.ecommerce.multiverse.modal.User;
import com.shopora.ecommerce.multiverse.modal.VerificationCode;
import org.springframework.data.jpa.repository.JpaRepository;
public interface VerificationCodeRepository extends JpaRepository<VerificationCode,Long> {
    VerificationCode findByEmail(String email);

    String user(User user);

    VerificationCode findByOtp(String otp);
}
