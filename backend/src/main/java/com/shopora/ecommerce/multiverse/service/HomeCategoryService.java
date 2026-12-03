package com.shopora.ecommerce.multiverse.service;

import com.shopora.ecommerce.multiverse.modal.HomeCategory;

import java.util.List;

public interface HomeCategoryService {
    HomeCategory createHomeCategory(HomeCategory homeCategory);
    List<HomeCategory> createCategories(List<HomeCategory> homeCategories);
    HomeCategory updateHomeCategory(HomeCategory category,Long id) throws Exception;
    List<HomeCategory> getAllHomeCategories();

}
