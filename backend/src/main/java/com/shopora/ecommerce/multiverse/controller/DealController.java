package com.shopora.ecommerce.multiverse.controller;

import com.shopora.ecommerce.multiverse.modal.Deal;
import com.shopora.ecommerce.multiverse.response.ApiResponse;
import com.shopora.ecommerce.multiverse.service.DealService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class DealController {
    private final DealService dealService;

    @GetMapping("/deals")
    public ResponseEntity<List<Deal>> getDeals() {
        return ResponseEntity.ok(dealService.getDeals());
    }

    @GetMapping("/admin/deals")
    public ResponseEntity<List<Deal>> getAdminDeals() {
        return ResponseEntity.ok(dealService.getDeals());
    }

    @PostMapping("/admin/deals")
    public ResponseEntity<Deal> createDeals(
            @RequestBody Deal deals
    ){
        Deal createdDeals=dealService.createDeal(deals);
        return new ResponseEntity<>(createdDeals, HttpStatus.ACCEPTED);
    }

    @PatchMapping("/admin/deals/{id}")
    public ResponseEntity<Deal> updateDeal(
            @PathVariable Long id,
            @RequestBody Deal deal
    )throws Exception{
        Deal updatedDeal=dealService.updateDeal(deal,id);
        return ResponseEntity.ok(updatedDeal);
    }

    @DeleteMapping("/admin/deals/{id}")
    public  ResponseEntity<ApiResponse> deleteDeals(
            @PathVariable Long id
    )throws  Exception{
        dealService.deleteDeal(id);
        ApiResponse apiResponse=new ApiResponse();
        apiResponse.setMessage("Daal deleted");

        return new ResponseEntity<>(apiResponse,HttpStatus.ACCEPTED);
    }
}
