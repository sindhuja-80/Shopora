package com.shopora.ecommerce.multiverse.repository;

import com.shopora.ecommerce.multiverse.modal.Wishlist;
import org.springframework.data.jpa.repository.JpaRepository;

public interface WishlistRepository extends JpaRepository<Wishlist,Long> {
    Wishlist findByUserId(Long userId);
    boolean existsByProducts_Id(Long productId);
}
