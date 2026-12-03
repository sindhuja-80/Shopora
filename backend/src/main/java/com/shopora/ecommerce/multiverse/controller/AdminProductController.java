package com.shopora.ecommerce.multiverse.controller;

import com.shopora.ecommerce.multiverse.exceptions.ProductException;
import com.shopora.ecommerce.multiverse.modal.Product;
import com.shopora.ecommerce.multiverse.response.ProductResponse;
import com.shopora.ecommerce.multiverse.service.ProductService;
import com.shopora.ecommerce.multiverse.service.SellerService;
import com.shopora.ecommerce.multiverse.modal.Seller;
import com.shopora.ecommerce.multiverse.domain.AccountStatus;
import com.shopora.ecommerce.multiverse.request.CreateProductRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequiredArgsConstructor
@RequestMapping("/admin/products")
public class AdminProductController {
    private final ProductService productService;
    private final SellerService sellerService;

    @PostMapping
    public ResponseEntity<ProductResponse> createProductForSeller(
            @RequestParam Long sellerId,
            @RequestBody CreateProductRequest request
    ) throws Exception {
        Seller seller = sellerService.getSellerById(sellerId);
        if (seller.getAccountStatus() != AccountStatus.ACTIVE) {
            throw new IllegalArgumentException("Choose an active seller for this product.");
        }
        Product product = productService.createProduct(request, seller);
        return ResponseEntity.status(HttpStatus.CREATED).body(ProductResponse.from(product));
    }

    @GetMapping("/without-images")
    public ResponseEntity<List<ProductResponse>> getProductsWithoutPublicImages() {
        List<ProductResponse> products = productService.getProductsWithoutPublicImages().stream()
                .map(ProductResponse::from)
                .toList();
        return ResponseEntity.ok(products);
    }

    @DeleteMapping("/without-images/{productId}")
    public ResponseEntity<Map<String, String>> deleteProductWithoutPublicImages(@PathVariable Long productId)
            throws ProductException {
        Product product = productService.findProductById(productId);
        if (!ProductResponse.publicImageUrls(product.getImages()).isEmpty()) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("message", "Products with valid photos cannot be removed by this action."));
        }

        try {
            productService.deleteProductForAdminCleanup(productId);
            return ResponseEntity.noContent().build();
        } catch (DataIntegrityViolationException exception) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of(
                            "message",
                            "This product is linked to customer data and cannot be permanently removed."
                    ));
        }
    }
}
