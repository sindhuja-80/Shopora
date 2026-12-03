package com.shopora.ecommerce.multiverse.controller;

import com.shopora.ecommerce.multiverse.modal.Home;
import com.shopora.ecommerce.multiverse.modal.HomeCategory;
import com.shopora.ecommerce.multiverse.service.HomeCategoryService;
import com.shopora.ecommerce.multiverse.service.HomeService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class HomeCategoryController {
    private final HomeCategoryService homeCategoryService;
    private final HomeService homeService;

    @GetMapping("/home/categories")
    public ResponseEntity<List<HomeCategory>> getPublicHomeCategories(
            @RequestParam(required = false) com.shopora.ecommerce.multiverse.modal.HomeCategorySection section
    ) {
        List<HomeCategory> categories = homeCategoryService.getAllHomeCategories();
        if (section != null) {
            categories = categories.stream()
                    .filter(category -> category.getSection() == section)
                    .toList();
        }
        return ResponseEntity.ok(categories);
    }

    @PostMapping("/home/categories")
    public ResponseEntity<Home> createHomeCategories(
            @RequestBody List<HomeCategory> homeCategories
            ){
        List<HomeCategory> categories=homeCategoryService.createCategories(homeCategories);
        Home home=homeService.createHomePageData(categories);
        return new ResponseEntity<>(home, HttpStatus.ACCEPTED);
    }

//    admin
    @GetMapping("/admin/home-category")
    public ResponseEntity<List<HomeCategory>> getHomeCategory(
            @RequestParam(required = false) com.shopora.ecommerce.multiverse.modal.HomeCategorySection section
    )throws Exception{
        List<HomeCategory> categories=homeCategoryService.getAllHomeCategories();
        if (section != null) {
            categories = categories.stream()
                    .filter(category -> category.getSection() == section)
                    .toList();
        }
        return ResponseEntity.ok(categories);
    }
    @PatchMapping("/admin/home-category/{id}")
    public ResponseEntity<HomeCategory> updateHomeCategory(
            @PathVariable Long id,
            @RequestBody HomeCategory homeCategory
    ) throws Exception {

        HomeCategory updatedCategory =
                homeCategoryService.updateHomeCategory(homeCategory,id);

        return ResponseEntity.ok(updatedCategory);
    }
}
