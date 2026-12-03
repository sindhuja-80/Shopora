package com.shopora.ecommerce.multiverse.repository;

import com.shopora.ecommerce.multiverse.modal.SellerReport;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SellerReportRepository extends JpaRepository<SellerReport,Long> {
    SellerReport findBySellerId(Long sellerId);
}
