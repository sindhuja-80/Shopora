package com.shopora.ecommerce.multiverse.controller;

import com.shopora.ecommerce.multiverse.domain.AccountStatus;
import com.shopora.ecommerce.multiverse.exceptions.SellerException;
import com.shopora.ecommerce.multiverse.modal.Seller;
import com.shopora.ecommerce.multiverse.modal.SellerReport;
import com.shopora.ecommerce.multiverse.modal.VerificationCode;
import com.shopora.ecommerce.multiverse.repository.VerificationCodeRepository;
import com.shopora.ecommerce.multiverse.request.LoginOtpRequest;
import com.shopora.ecommerce.multiverse.request.LoginRequest;
import com.shopora.ecommerce.multiverse.response.ApiResponse;
import com.shopora.ecommerce.multiverse.response.AuthResponse;
import com.shopora.ecommerce.multiverse.response.SellerAdminResponse;
import com.shopora.ecommerce.multiverse.service.AuthService;
import com.shopora.ecommerce.multiverse.service.EmailService;
import com.shopora.ecommerce.multiverse.service.SellerReportService;
import com.shopora.ecommerce.multiverse.service.SellerService;
import com.shopora.ecommerce.multiverse.util.OtpUtil;
import jakarta.mail.MessagingException;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/sellers")
public class SellerController {
    private final SellerService sellerService;
    private final VerificationCodeRepository verificationCodeRepository;
    private final AuthService authService;
    private final EmailService emailService;
    private final SellerReportService sellerReportService;

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> loginseller( @RequestBody LoginRequest req) throws Exception {
        String otp=req.getOtp();
        String email=req.getEmail();
        req.setEmail("seller_"+email);
        AuthResponse authResponse=authService.signing(req);
        return  ResponseEntity.ok(authResponse);
    }

    @PatchMapping("/verify/{otp}")
    public ResponseEntity<Seller> verifySellerEmail(@PathVariable String otp) throws Exception{
        VerificationCode verificationCode=verificationCodeRepository.findByOtp(otp);

        if(verificationCode == null || !verificationCode.getOtp().equals(otp)){
            throw new Exception("wrong otp..");
        }
        Seller seller=sellerService.verifyEmail(verificationCode.getEmail(),otp);
        return new ResponseEntity<>(seller, HttpStatus.OK);
    }

    @PostMapping
    @Transactional(rollbackFor = Exception.class)
    public ResponseEntity<Seller> createSeller(@RequestBody Seller seller) throws Exception, MessagingException {
        Seller savedSeller=sellerService.createSeller(seller);
        String otp= OtpUtil.generateOtp();

        VerificationCode verificationCode=new VerificationCode();
        verificationCode.setOtp(otp);
        verificationCode.setEmail(seller.getEmail());
        verificationCodeRepository.save(verificationCode);
        String subject="Shopora Email Verification Code";
        String text="Welcome to Shopora. Your seller email verification code is: "+verificationCode.getOtp();
        emailService.sendVerificationOtpEmail(seller.getEmail(),verificationCode.getOtp(),subject,text);
        return new ResponseEntity<>(savedSeller,HttpStatus.CREATED);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Seller> getSellerById(@PathVariable Long id) throws SellerException {
        Seller seller=sellerService.getSellerById(id);
        return new ResponseEntity<>(seller,HttpStatus.OK);
    }

    @GetMapping("/profile")
    public ResponseEntity<Seller> getSellerByJwt(@RequestHeader("Authorization") String jwt)throws Exception{
        Seller seller=sellerService.getSellerProfile(jwt);
        return new ResponseEntity<>(seller,HttpStatus.OK);
    }

    @GetMapping("/report")
    public ResponseEntity<SellerReport> getSellerReport(@RequestHeader("Authorization") String jwt) throws Exception{
        Seller seller=sellerService.getSellerProfile(jwt);
        SellerReport report=sellerReportService.setSellerReport(seller);
        return new ResponseEntity<>(report,HttpStatus.OK);
    }

    @GetMapping
    public ResponseEntity<List<SellerAdminResponse>> getAllSellers(@RequestParam(required = false)AccountStatus status){
        List<SellerAdminResponse> sellers=sellerService.getAllSeller(status).stream()
                .map(SellerAdminResponse::from)
                .toList();
        return ResponseEntity.ok(sellers);
    }

    @PatchMapping()
    public ResponseEntity<Seller> updateSeller(@RequestHeader("Authorization") String jwt,@RequestBody Seller seller)throws Exception{
        Seller profile=sellerService.getSellerProfile(jwt);
        Seller updatedSeller=sellerService.updateSeller(profile.getId(),seller);
        return ResponseEntity.ok(updatedSeller);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteSeller(@PathVariable Long id)throws Exception{
        sellerService.deleteSeller(id);
        return ResponseEntity.noContent().build();
    }
}
