package com.shopora.ecommerce.multiverse.modal;

import lombok.Data;

@Data
public class BankDetails {
    private String accountNumber;
    private String accountHolderName;
    private  String bankName;
    private String ifscCode;
}
