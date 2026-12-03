package com.shopora.ecommerce.multiverse.controller;

import com.shopora.ecommerce.multiverse.domain.OrderStatus;
import com.shopora.ecommerce.multiverse.domain.PaymentStatus;
import com.shopora.ecommerce.multiverse.modal.Order;
import com.shopora.ecommerce.multiverse.modal.Seller;
import com.shopora.ecommerce.multiverse.modal.SellerReport;
import com.shopora.ecommerce.multiverse.response.OrderResponse;
import com.shopora.ecommerce.multiverse.service.OrderService;
import com.shopora.ecommerce.multiverse.service.SellerReportService;
import com.shopora.ecommerce.multiverse.service.SellerService;
import com.shopora.ecommerce.multiverse.service.TransactionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/seller/orders")
public class SellerOrderController {
    private final OrderService orderService;
    private final SellerService sellerService;
    private final SellerReportService sellerReportService;
    private final TransactionService transactionService;

    @GetMapping()
    public ResponseEntity<List<OrderResponse>> getAllOrderHandler(@RequestHeader("Authorization")String jwt) throws Exception{
        Seller seller=sellerService.getSellerProfile(jwt);
        List<OrderResponse> orders=orderService.sellersOrder(seller.getId()).stream()
                .map(OrderResponse::from)
                .toList();

        return new ResponseEntity<>(orders, HttpStatus.ACCEPTED);
    }
    @PatchMapping("/{orderId}/status/{orderStatus}")
    public ResponseEntity<OrderResponse> updateOrderHandler(@RequestHeader("Authorization") String jwt, @PathVariable Long orderId, @PathVariable OrderStatus orderStatus)throws Exception{
        Seller seller=sellerService.getSellerProfile(jwt);
        Order existingOrder=orderService.findOrderById(orderId);
        if (existingOrder.getSellerId() == null || !existingOrder.getSellerId().equals(seller.getId())) {
            throw new AccessDeniedException("This order does not belong to the signed-in seller.");
        }
        if (existingOrder.getPaymentMethod() != com.shopora.ecommerce.multiverse.modal.PaymentMethod.CASH_ON_DELIVERY
                && existingOrder.getPaymentStatus() != PaymentStatus.COMPLETED) {
            throw new IllegalArgumentException("Only paid orders can be processed.");
        }

        OrderStatus currentStatus = existingOrder.getOrderStatus();
        boolean validTransition = currentStatus != null && switch (currentStatus) {
            case PENDING, PLACED -> orderStatus == OrderStatus.CONFIRMED;
            case CONFIRMED -> orderStatus == OrderStatus.SHIPPED;
            case SHIPPED -> orderStatus == OrderStatus.DELIVERED;
            case DELIVERED, CANCELLED -> false;
        };
        if (!validTransition) {
            throw new IllegalArgumentException("The requested order status transition is not allowed.");
        }

        Order order=orderService.updateOrderStatus(orderId,orderStatus);
        if (orderStatus == OrderStatus.DELIVERED
                && order.getPaymentMethod() == com.shopora.ecommerce.multiverse.modal.PaymentMethod.CASH_ON_DELIVERY
                && existingOrder.getPaymentStatus() != PaymentStatus.COMPLETED) {
            transactionService.createTransaction(order);
            SellerReport report = sellerReportService.setSellerReport(seller);
            long totalEarnings = (report.getTotalEarnings() == null ? 0 : report.getTotalEarnings())
                    + order.getTotalSellingPrice();
            report.setTotalEarnings(totalEarnings);
            report.setTotalSales(
                    (report.getTotalSales() == null ? 0 : report.getTotalSales()) + order.getTotalItem()
            );
            report.setTotalTranscations(
                    (report.getTotalTranscations() == null ? 0 : report.getTotalTranscations()) + 1
            );
            report.setNetEarnings(
                    totalEarnings
                            - (report.getTotalRefunds() == null ? 0 : report.getTotalRefunds())
                            - (report.getTotalTax() == null ? 0 : report.getTotalTax())
            );
            sellerReportService.updateSellerReport(report);
        }
        return new ResponseEntity<>(OrderResponse.from(order),HttpStatus.ACCEPTED);
    }
}
