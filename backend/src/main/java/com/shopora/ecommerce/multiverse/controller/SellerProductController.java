package com.shopora.ecommerce.multiverse.controller;

import com.shopora.ecommerce.multiverse.exceptions.ProductException;
import com.shopora.ecommerce.multiverse.exceptions.SellerException;
import com.shopora.ecommerce.multiverse.modal.Product;
import com.shopora.ecommerce.multiverse.modal.Seller;
import com.shopora.ecommerce.multiverse.request.CreateProductRequest;
import com.shopora.ecommerce.multiverse.response.ProductResponse;
import com.shopora.ecommerce.multiverse.service.ProductService;
import com.shopora.ecommerce.multiverse.service.SellerService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/sellers/products")
public class SellerProductController {
    private final ProductService productService;
    private final SellerService sellerService;

    @GetMapping()
    public ResponseEntity<List<ProductResponse>> getProductBySellerId(@RequestHeader("Authorization") String jwt) throws Exception {
        Seller seller=sellerService.getSellerProfile(jwt);
        List<ProductResponse> products=productService.getProductBySellerId(seller.getId())
                .stream()
                .map(ProductResponse::from)
                .toList();
        return new ResponseEntity<>(products, HttpStatus.OK);
    }

    @PostMapping
    public ResponseEntity<ProductResponse> createProduct(@RequestBody CreateProductRequest request,@RequestHeader("Authorization") String jwt) throws Exception{
        Seller seller=sellerService.getSellerProfile(jwt);
        Product product=productService.createProduct(request,seller);
        return new ResponseEntity<>(ProductResponse.from(product),HttpStatus.CREATED);
    }
    @DeleteMapping("/{productId}")
    public ResponseEntity<Void> deleteProduct(
            @PathVariable Long productId,
            @RequestHeader("Authorization") String jwt
    ) throws Exception {
        try{
            Seller seller=sellerService.getSellerProfile(jwt);
            Product product=productService.findProductById(productId);
            if (product.getSeller() == null || product.getSeller().getId() != seller.getId()) {
                return new ResponseEntity<>(HttpStatus.FORBIDDEN);
            }
            productService.deleteProduct(productId);
            return new ResponseEntity<>(HttpStatus.OK);
        }catch (ProductException e){
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
    }
    @PutMapping("/{productId}")
    public ResponseEntity<ProductResponse> updateProduct(
            @PathVariable Long productId,
            @RequestBody Product product,
            @RequestHeader("Authorization") String jwt
    ) throws Exception {
        Seller seller=sellerService.getSellerProfile(jwt);
        Product existing=productService.findProductById(productId);
        if (existing.getSeller() == null || existing.getSeller().getId() != seller.getId()) {
            return new ResponseEntity<>(HttpStatus.FORBIDDEN);
        }
        product.setSeller(seller);
        product.setCategory(existing.getCategory());
        product.setCreatedAt(existing.getCreatedAt());
        product.setReviews(existing.getReviews());

        Product updatedProduct=productService.updateProduct(productId,product);
        return new ResponseEntity<>(ProductResponse.from(updatedProduct),HttpStatus.OK);

    }
}
