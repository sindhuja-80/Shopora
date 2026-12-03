package com.shopora.ecommerce.multiverse.service.impl;

import com.shopora.ecommerce.multiverse.repository.AddressRepository;
import com.shopora.ecommerce.multiverse.repository.CartRepository;
import com.shopora.ecommerce.multiverse.repository.OrderItemRepository;
import com.shopora.ecommerce.multiverse.repository.OrderRepository;
import com.shopora.ecommerce.multiverse.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class OrderServiceImplTest {
    @Mock
    private OrderRepository orderRepository;
    @Mock
    private CartRepository cartRepository;
    @Mock
    private AddressRepository addressRepository;
    @Mock
    private OrderItemRepository orderItemRepository;
    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private OrderServiceImpl orderService;

    @Test
    void missingOrderReturnsNotFoundInsteadOfInternalServerError() {
        when(orderRepository.findDetailedById(102L)).thenReturn(Optional.empty());

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> orderService.findOrderById(102L)
        );

        assertEquals(HttpStatus.NOT_FOUND, exception.getStatusCode());
        assertEquals("Order 102 was not found.", exception.getReason());
    }
}
