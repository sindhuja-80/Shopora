package com.shopora.ecommerce.multiverse.modal;

import com.shopora.ecommerce.multiverse.domain.AccountStatus;
import com.shopora.ecommerce.multiverse.domain.USER_ROLE;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@EqualsAndHashCode

public class Seller {

        @Id
        @GeneratedValue(strategy = GenerationType.AUTO)
        private long id;

        private String sellerName;

        @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
        private String mobile;

        @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
        @Column(unique = true,nullable = false)
        private String email;

        @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
        private String password;
        @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
        @Embedded
        private BusinessDetails businessDetails=new BusinessDetails();

        @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
        @Embedded
        private BankDetails bankDetails =new BankDetails();

        @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
        @OneToOne(cascade=CascadeType.ALL)
        private Address pickUpAddress=new Address();

        @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
        private String GSTIN;

        private USER_ROLE role=USER_ROLE.ROLE_SELLER;

        private boolean isEmailVerified=false;

        private AccountStatus accountStatus=AccountStatus.PENDING_VERIFICATION;
}
