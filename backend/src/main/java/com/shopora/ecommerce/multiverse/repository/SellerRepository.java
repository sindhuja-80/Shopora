package com.shopora.ecommerce.multiverse.repository;

import com.shopora.ecommerce.multiverse.domain.AccountStatus;
import com.shopora.ecommerce.multiverse.modal.Seller;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SellerRepository extends JpaRepository<Seller,Long> {
    Seller findByEmail(String email);

    List<Seller> findByAccountStatus(AccountStatus status);
}
