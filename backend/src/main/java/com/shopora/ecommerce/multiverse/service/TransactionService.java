package com.shopora.ecommerce.multiverse.service;

import com.shopora.ecommerce.multiverse.modal.Order;
import com.shopora.ecommerce.multiverse.modal.Seller;
import com.shopora.ecommerce.multiverse.modal.Transaction;


import java.util.List;
public interface TransactionService {
    Transaction createTransaction(Order order);
    List<Transaction> getTransactionBySellerId(Seller seller);
    List<Transaction> getAllTransactions();
}
