package com.shopora.ecommerce.multiverse.controller;

import com.shopora.ecommerce.multiverse.exceptions.ProductException;
import com.shopora.ecommerce.multiverse.modal.Cart;
import com.shopora.ecommerce.multiverse.modal.CartItem;
import com.shopora.ecommerce.multiverse.modal.Product;
import com.shopora.ecommerce.multiverse.modal.User;
import com.shopora.ecommerce.multiverse.request.AddItemRequest;
import com.shopora.ecommerce.multiverse.response.ApiResponse;
import com.shopora.ecommerce.multiverse.response.CartResponse;
import com.shopora.ecommerce.multiverse.service.CartItemService;
import com.shopora.ecommerce.multiverse.service.CartService;
import com.shopora.ecommerce.multiverse.service.ProductService;
import com.shopora.ecommerce.multiverse.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/cart")
public class CartController {
    private final CartService cartService;
    private final CartItemService cartItemService;
    private final UserService userService;
    private final ProductService productService;

    @GetMapping
    public ResponseEntity<CartResponse> findUserCartHandler(@RequestHeader("Authorization")String jwt) throws Exception{
        User user =userService.findUserByJwtToken(jwt);
        Cart cart=cartService.findUserCart(user);

        return new ResponseEntity<>(CartResponse.from(cart), HttpStatus.OK);
    }
    @PutMapping("/add")
    public ResponseEntity<CartItem> addItemToCart(@RequestBody AddItemRequest req,@RequestHeader("Authorization") String jwt) throws ProductException, Exception {
        User user=userService.findUserByJwtToken(jwt);
        Product product=productService.findProductById(req.getProductId());

        CartItem item=cartService.addCartItem(user,product,req.getSize(),req.getQuantity());

        ApiResponse res=new ApiResponse();
        res.setMessage("Item Added To Cart Successfully");

        return new ResponseEntity<>(item,HttpStatus.ACCEPTED);
    }
    @DeleteMapping("/item/{cartItemId}")
    public ResponseEntity<ApiResponse> deleteCartItemHandler(@PathVariable Long cartItemId,@RequestHeader("Authorization") String jwt) throws Exception{
        User user=userService.findUserByJwtToken(jwt);
        cartItemService.removeCartItem(user.getId(),cartItemId);

        ApiResponse res=new ApiResponse();
        res.setMessage("item Remove From Cart");
        return new ResponseEntity<ApiResponse>(res,HttpStatus.ACCEPTED);
    }
    @PutMapping("/item/{cartItemId}")
    public ResponseEntity<CartItem> updateCartItemHandler(@PathVariable Long cartItemId,@RequestBody CartItem cartItem,@RequestHeader("Authorization") String jwt)throws Exception{
        User user=userService.findUserByJwtToken(jwt);
        CartItem updatedCartItem=null;
        if(cartItem.getQuantity()>0){
            updatedCartItem=cartItemService.updateCartItem(user.getId(),cartItemId,cartItem);
        }
        return new ResponseEntity<>(updatedCartItem,HttpStatus.ACCEPTED);
    }
}
