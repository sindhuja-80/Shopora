package com.shopora.ecommerce.multiverse.controller;

import com.shopora.ecommerce.multiverse.modal.Seller;
import com.shopora.ecommerce.multiverse.modal.Transaction;
import com.shopora.ecommerce.multiverse.repository.SellerRepository;
import com.shopora.ecommerce.multiverse.response.TransactionResponse;
import com.shopora.ecommerce.multiverse.service.SellerService;
import com.shopora.ecommerce.multiverse.service.TransactionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/transaction")
public class TransactionController {
  private final TransactionService transactionService;
  private final SellerService sellerService;


    @GetMapping("/seller")
    public ResponseEntity<List<TransactionResponse>> getTransactionByService(
            @RequestHeader("Authorization") String jwt
    )throws Exception{
        Seller seller=sellerService.getSellerProfile(jwt);

        List<TransactionResponse> transactions=transactionService.getTransactionBySellerId(seller)
                .stream()
                .map(TransactionResponse::from)
                .toList();
        return ResponseEntity.ok(transactions);
    }

    @GetMapping
    public ResponseEntity<List<TransactionResponse>> getAllTransactions(){
        List<TransactionResponse> transactions=transactionService.getAllTransactions()
                .stream()
                .map(TransactionResponse::from)
                .toList();
        return ResponseEntity.ok(transactions);
    }
}
