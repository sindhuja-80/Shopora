package com.shopora.ecommerce.multiverse.controller;

import com.shopora.ecommerce.multiverse.modal.Product;
import com.shopora.ecommerce.multiverse.modal.User;
import com.shopora.ecommerce.multiverse.modal.Wishlist;
import com.shopora.ecommerce.multiverse.response.WishlistResponse;
import com.shopora.ecommerce.multiverse.service.ProductService;
import com.shopora.ecommerce.multiverse.service.UserService;
import com.shopora.ecommerce.multiverse.service.WishlistService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/wishlist")
public class WishlistController {
    private final WishlistService wishlistService;
    private final UserService userService;
    private final ProductService productService;

    @GetMapping
    public ResponseEntity<WishlistResponse> getWishlistByUserId(
            @RequestHeader("Authorization") String jwt
    )throws Exception{
        User user=userService.findUserByJwtToken(jwt);
        Wishlist wishlist=wishlistService.getWishListByUserId(user);
        return ResponseEntity.ok(WishlistResponse.from(wishlist));
    }

    @PostMapping("/products/{productId}")
    public ResponseEntity<WishlistResponse> addProductToWishlist(
            @PathVariable Long productId,
            @RequestHeader("Authorization") String jwt
    ) throws Exception{
        Product product=productService.findProductById(productId);
        User user=userService.findUserByJwtToken(jwt);
        Wishlist updatedWishlist=wishlistService.addProductToWishlist(user,product);
        return ResponseEntity.ok(WishlistResponse.from(updatedWishlist));
    }

    @DeleteMapping("/products/{productId}")
    public ResponseEntity<WishlistResponse> removeProductFromWishlist(
            @PathVariable Long productId,
            @RequestHeader("Authorization") String jwt
    ) throws Exception {
        Product product=productService.findProductById(productId);
        User user=userService.findUserByJwtToken(jwt);
        Wishlist updatedWishlist=wishlistService.removeProductFromWishlist(user,product);
        return ResponseEntity.ok(WishlistResponse.from(updatedWishlist));
    }
}
