package com.shopora.ecommerce.multiverse.controller;

import com.shopora.ecommerce.multiverse.response.ApiResponse;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class HomeController {
    @GetMapping
    public ApiResponse HomeControllerHandler(){
        ApiResponse apiResponse=new ApiResponse();
        apiResponse.setMessage("Hello World");
        return apiResponse;
    }
}
