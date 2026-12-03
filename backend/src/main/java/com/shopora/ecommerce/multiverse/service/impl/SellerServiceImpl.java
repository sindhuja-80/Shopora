package com.shopora.ecommerce.multiverse.service.impl;

import com.shopora.ecommerce.multiverse.config.JwtProvider;
import com.shopora.ecommerce.multiverse.domain.AccountStatus;
import com.shopora.ecommerce.multiverse.domain.USER_ROLE;
import com.shopora.ecommerce.multiverse.exceptions.SellerException;
import com.shopora.ecommerce.multiverse.modal.Address;
import com.shopora.ecommerce.multiverse.modal.Seller;
import com.shopora.ecommerce.multiverse.repository.AddressRepository;
import com.shopora.ecommerce.multiverse.repository.SellerRepository;
import com.shopora.ecommerce.multiverse.service.SellerService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
@Service
@RequiredArgsConstructor
public class SellerServiceImpl implements SellerService {
    private final SellerRepository sellerRepository;
    private final JwtProvider jwtProvider;
    private final PasswordEncoder passwordEncoder;
    private final AddressRepository addressRepository;
    @Override
    public Seller getSellerProfile(String jwt) throws Exception {
        String email=jwtProvider.getEmailFromJwtToken(jwt);
        return this.getSellerByEmail(email);
    }

    @Override
    public Seller createSeller(Seller seller) throws Exception {
        Seller sellerExists=sellerRepository.findByEmail(seller.getEmail());
        if(sellerExists!=null){
            throw new Exception("seller already exists. user different email id");
        }
        Address savedAddress=addressRepository.save(seller.getPickUpAddress());
        Seller newSeller=new Seller();
        newSeller.setEmail(seller.getEmail());
        newSeller.setPassword(passwordEncoder.encode(seller.getPassword()));
        newSeller.setSellerName(seller.getSellerName());
        newSeller.setPickUpAddress(savedAddress);
        newSeller.setGSTIN(seller.getGSTIN());
        newSeller.setRole(USER_ROLE.ROLE_SELLER);
        newSeller.setMobile(seller.getMobile());
        newSeller.setBankDetails(seller.getBankDetails());
        newSeller.setBusinessDetails(seller.getBusinessDetails());

        return sellerRepository.save(newSeller);
    }

    @Override
    public Seller getSellerById(Long id) throws SellerException {
        return sellerRepository.findById(id).orElseThrow(()->new SellerException("seller not found with id "+id));
    }

    @Override
    public Seller getSellerByEmail(String email) throws Exception {
        Seller seller=sellerRepository.findByEmail(email);
        if(seller==null){
            throw new Exception("seller not found");
        }
        return seller;
    }

    @Override
    public List<Seller> getAllSeller(AccountStatus status) {
        return status == null
                ? sellerRepository.findAll()
                : sellerRepository.findByAccountStatus(status);
    }

    @Override
    public Seller updateSeller(Long id, Seller seller) throws Exception {
        Seller existingUser=this.getSellerById(id);
        if(seller.getSellerName()!=null){
            existingUser.setSellerName((seller.getSellerName()));
        }
        if(seller.getMobile()!=null){
            existingUser.setMobile(seller.getMobile());
        }
        if(seller.getEmail()!=null){
            existingUser.setEmail(seller.getEmail());
        }
        if(seller.getBusinessDetails()!=null && seller.getBusinessDetails().getBusinessName()!=null){
            existingUser.getBusinessDetails().setBusinessName(seller.getBusinessDetails().getBusinessName());
        }
        if(seller.getBankDetails()!=null && seller.getBankDetails().getAccountHolderName()!=null && seller.getBankDetails().getIfscCode()!=null  && seller.getBankDetails().getAccountNumber()!=null){
            existingUser.getBankDetails().setAccountHolderName(seller.getBankDetails().getAccountHolderName());
            existingUser.getBankDetails().setAccountNumber(seller.getBankDetails().getAccountNumber());
            existingUser.getBankDetails().setIfscCode(seller.getBankDetails().getIfscCode());
        }
        if(seller.getPickUpAddress()!=null
                && seller.getPickUpAddress().getAddress()!=null
        && seller.getPickUpAddress().getMobile()!=null
        && seller.getPickUpAddress().getCity()!=null
        && seller.getPickUpAddress().getState()!=null){
            existingUser.getPickUpAddress().setAddress(seller.getPickUpAddress().getAddress());
            existingUser.getPickUpAddress().setState(seller.getPickUpAddress().getState());
            existingUser.getPickUpAddress().setMobile(seller.getPickUpAddress().getMobile());
            existingUser.getPickUpAddress().setPincode(seller.getPickUpAddress().getPincode());
        }
        if(seller.getGSTIN()!=null){
            existingUser.setGSTIN(seller.getGSTIN());
        }
        return sellerRepository.save(existingUser);
    }

    @Override
    public void deleteSeller(Long id) throws Exception {
        Seller seller=getSellerById(id);
        sellerRepository.delete(seller);

    }

    @Override
    public Seller verifyEmail(String email, String otp) throws Exception {
        Seller seller=getSellerByEmail(email);
        seller.setEmailVerified(true);
        return sellerRepository.save(seller);
    }


    @Override
    public Seller updateSellerAccountStatus(Long sellerId, AccountStatus status) throws Exception {
       Seller seller=getSellerById(sellerId);
       seller.setAccountStatus(status);
        return sellerRepository.save(seller);
    }
}
