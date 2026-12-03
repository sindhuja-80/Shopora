package com.shopora.ecommerce.multiverse.response;

import com.shopora.ecommerce.multiverse.modal.Transaction;

import java.time.LocalDateTime;

public record TransactionResponse(
        long id,
        LocalDateTime date,
        Long orderId,
        Integer amount,
        String customerName
) {
    public static TransactionResponse from(Transaction transaction) {
        return new TransactionResponse(
                transaction.getId(),
                transaction.getDate(),
                transaction.getOrder() == null ? null : transaction.getOrder().getId(),
                transaction.getOrder() == null ? null : transaction.getOrder().getTotalSellingPrice(),
                transaction.getCustomer() == null ? null : transaction.getCustomer().getFullName()
        );
    }
}
