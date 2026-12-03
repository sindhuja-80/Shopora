package com.shopora.ecommerce.multiverse.service;

import com.shopora.ecommerce.multiverse.modal.Seller;
import com.shopora.ecommerce.multiverse.modal.SellerReport;

public interface SellerReportService {
    SellerReport setSellerReport(Seller seller);
    SellerReport updateSellerReport(SellerReport sellerReport);

}
