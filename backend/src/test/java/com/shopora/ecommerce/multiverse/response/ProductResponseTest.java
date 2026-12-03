package com.shopora.ecommerce.multiverse.response;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.shopora.ecommerce.multiverse.modal.BusinessDetails;
import com.shopora.ecommerce.multiverse.modal.Product;
import com.shopora.ecommerce.multiverse.modal.Seller;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;

class ProductResponseTest {
    @Test
    void exposesOnlyPublicSellerFieldsAndSecureImageUrls() throws JsonProcessingException {
        Seller seller = new Seller();
        seller.setSellerName("Shopora Store");
        seller.setPassword("must-not-be-serialized");
        BusinessDetails businessDetails = new BusinessDetails();
        businessDetails.setBusinessName("Shopora Business");
        businessDetails.setLogo("https://res.cloudinary.com/shopora/logo.png");
        seller.setBusinessDetails(businessDetails);

        Product product = new Product();
        product.setId(7);
        product.setTitle("Example product");
        product.setMrpPrice(1000);
        product.setSellingPrice(800);
        product.setImages(List.of(
                "https://res.cloudinary.com/shopora/product.png",
                "product.jpg",
                "http://example.com/insecure.png",
                "https://user:password@example.com/private.png"
        ));
        product.setSeller(seller);

        ProductResponse response = ProductResponse.from(product);
        String json = new ObjectMapper().writeValueAsString(response);

        assertEquals(List.of("https://res.cloudinary.com/shopora/product.png"), response.images());
        assertEquals("Shopora Store", response.seller().sellerName());
        assertEquals("Shopora Business", response.seller().businessDetails().businessName());
        assertFalse(json.contains("password"));
        assertFalse(json.contains("bankDetails"));
        assertFalse(json.contains("pickUpAddress"));
        assertFalse(json.contains("accountNumber"));
    }
}
