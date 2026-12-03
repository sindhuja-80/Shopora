package com.shopora.ecommerce.multiverse.service.impl;

import com.shopora.ecommerce.multiverse.modal.CartItem;
import com.shopora.ecommerce.multiverse.modal.User;
import com.shopora.ecommerce.multiverse.repository.CartItemRepository;
import com.shopora.ecommerce.multiverse.service.CartItemService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.Objects;

@Service
@RequiredArgsConstructor
public class CartItemServiceImpl implements CartItemService {
    private final CartItemRepository cartItemRepository;
    @Override
    public CartItem updateCartItem(Long userId, Long id, CartItem cartItem) throws Exception {
        CartItem item=findCartItemById(id);
        User cartItemUser=item.getCart().getUser();
        if(Objects.equals(cartItemUser.getId(), userId)) {
            if (cartItem.getQuantity() < 1 ||
                    cartItem.getQuantity() > item.getProduct().getQuantity()) {
                throw new IllegalArgumentException("Quantity is outside the available stock");
            }
            item.setQuantity(cartItem.getQuantity());
            item.setMrpPrice(item.getQuantity()*item.getProduct().getMrpPrice());
            item.setSellingPrice(item.getQuantity()*item.getProduct().getSellingPrice());
            return cartItemRepository.save(item);
        }
        throw  new Exception("you can't update this cart item");
    }

    @Override
    public void removeCartItem(Long userId, Long cartItemId) throws Exception {
        CartItem item=findCartItemById(cartItemId);
        User cartItemUser=item.getCart().getUser();
        if(Objects.equals(cartItemUser.getId(), userId)){
            cartItemRepository.delete(item);
        }
        else throw new Exception(("you can't delete this item"));

    }

    @Override
    public CartItem findCartItemById(Long id) throws Exception {
        return cartItemRepository.findById(id).orElseThrow(()->new Exception("cart item not found with id"));
    }
}
