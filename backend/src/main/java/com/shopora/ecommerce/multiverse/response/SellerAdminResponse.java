package com.shopora.ecommerce.multiverse.response;

import com.shopora.ecommerce.multiverse.domain.AccountStatus;
import com.shopora.ecommerce.multiverse.modal.Seller;

public record SellerAdminResponse(
        long id,
        String sellerName,
        String email,
        String mobile,
        String GSTIN,
        String businessName,
        AccountStatus accountStatus
) {
    public static SellerAdminResponse from(Seller seller) {
        return new SellerAdminResponse(
                seller.getId(),
                seller.getSellerName(),
                seller.getEmail(),
                seller.getMobile(),
                seller.getGSTIN(),
                seller.getBusinessDetails() == null
                        ? null
                        : seller.getBusinessDetails().getBusinessName(),
                seller.getAccountStatus()
        );
    }
}
