package com.shopora.ecommerce.multiverse.controller;

import com.shopora.ecommerce.multiverse.modal.*;
import com.shopora.ecommerce.multiverse.domain.PaymentOrderStatus;
import com.shopora.ecommerce.multiverse.response.ApiResponse;
import com.shopora.ecommerce.multiverse.response.PaymentLinkResponse;
import com.shopora.ecommerce.multiverse.service.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.bind.annotation.*;

@RequiredArgsConstructor
@RestController
@RequestMapping("/api/payment")
public class PaymentController {
    final private PaymentService paymentService;
    private final UserService userService;
    private final SellerService sellerService;
    private final SellerReportService sellerReportService;
    private final TransactionService transactionService;
    private final CartService cartService;

    @GetMapping("/{paymentId}")
    public ResponseEntity<ApiResponse> paymentSuccessHandler(
            @PathVariable String paymentId,
            @RequestParam String paymentLinkId,
            @RequestHeader("Authorization") String jwt) throws Exception{
        User user=userService.findUserByJwtToken(jwt);
        PaymentOrder paymentOrder=paymentService.getPaymentOrderByPaymentId(paymentLinkId);
        if (paymentOrder.getUser().getId() != user.getId()) {
            throw new AccessDeniedException("This payment does not belong to the signed-in customer.");
        }
        boolean paymentSuccess=paymentService.ProceedPaymentOrder(
          paymentOrder,
                paymentId,
                paymentLinkId
        );
        if(paymentSuccess){
            for(Order order:paymentOrder.getOrders()){
                updateSellerReport(order);
            }
            cartService.clearUserCart(user);
        }
        ApiResponse res=new ApiResponse();
        res.setMessage(paymentSuccess ? "Payment successful." : "Payment has not been completed.");
        return new ResponseEntity<>(
                res,
                paymentSuccess ? HttpStatus.OK : HttpStatus.BAD_REQUEST
        );
    }

    @GetMapping("/stripe")
    public ResponseEntity<ApiResponse> stripePaymentSuccessHandler(
            @RequestParam String sessionId,
            @RequestHeader("Authorization") String jwt
    ) throws Exception {
        User user = userService.findUserByJwtToken(jwt);
        PaymentOrder paymentOrder = paymentService.getPaymentOrderByPaymentId(sessionId);
        if (paymentOrder.getUser().getId() != user.getId()) {
            throw new AccessDeniedException("This payment does not belong to the signed-in customer.");
        }
        boolean alreadyProcessed = paymentOrder.getStatus() == PaymentOrderStatus.SUCCESS;
        boolean paymentSuccess = paymentService.proceedStripePaymentOrder(paymentOrder, sessionId);
        if (paymentSuccess) {
            if (!alreadyProcessed) {
                for (Order order : paymentOrder.getOrders()) {
                    updateSellerReport(order);
                }
            }
            cartService.clearUserCart(user);
        }
        ApiResponse response = new ApiResponse();
        response.setMessage(paymentSuccess
                ? "Payment successful."
                : "Payment has not been completed.");
        return ResponseEntity.status(paymentSuccess ? HttpStatus.OK : HttpStatus.BAD_REQUEST)
                .body(response);
    }

    private void updateSellerReport(Order order) throws Exception {
        transactionService.createTransaction(order);
        Seller seller = sellerService.getSellerById(order.getSellerId());
        SellerReport report = sellerReportService.setSellerReport(seller);
        long totalEarnings = (report.getTotalEarnings() == null ? 0 : report.getTotalEarnings())
                + order.getTotalSellingPrice();
        long totalRefunds = report.getTotalRefunds() == null ? 0 : report.getTotalRefunds();
        long totalTax = report.getTotalTax() == null ? 0 : report.getTotalTax();
        report.setTotalOrders((report.getTotalOrders() == null ? 0 : report.getTotalOrders()) + 1);
        report.setTotalTranscations(
                (report.getTotalTranscations() == null ? 0 : report.getTotalTranscations()) + 1
        );
        report.setTotalEarnings(totalEarnings);
        report.setTotalSales(
                (report.getTotalSales() == null ? 0 : report.getTotalSales()) + order.getTotalItem()
        );
        report.setNetEarnings(totalEarnings - totalRefunds - totalTax);
        sellerReportService.updateSellerReport(report);
    }
}
