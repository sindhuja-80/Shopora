package com.shopora.ecommerce.multiverse.service.impl;

import com.shopora.ecommerce.multiverse.modal.HomeCategory;
import com.shopora.ecommerce.multiverse.repository.HomeCategoryRepository;
import com.shopora.ecommerce.multiverse.service.HomeCategoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
@Service
@RequiredArgsConstructor
public class HomeCategoryServiceImpl implements HomeCategoryService {
    private final HomeCategoryRepository homeCategoryRepository;
    @Override
    public HomeCategory createHomeCategory(HomeCategory homeCategory) {
        return homeCategoryRepository.save(homeCategory);
    }

    @Override
    public List<HomeCategory> createCategories(List<HomeCategory> homeCategories) {
        return homeCategoryRepository.saveAll(homeCategories);
    }

    @Override
    public HomeCategory updateHomeCategory(HomeCategory category, Long id) throws Exception {
        HomeCategory existingCategory=homeCategoryRepository.findById(id).orElseThrow(()->new Exception("category not found"));
        if(category.getImage()!=null){
            existingCategory.setImage(category.getImage());
        }
        if (category.getCategoryId()!=null){
            existingCategory.setCategoryId(category.getCategoryId());
        }
        if(category.getName()!=null){
            existingCategory.setName(category.getName());
        }
        if(category.getSection()!=null){
            existingCategory.setSection(category.getSection());
        }
        return homeCategoryRepository.save(existingCategory);
    }

    @Override
    public List<HomeCategory> getAllHomeCategories() {
        return homeCategoryRepository.findAll();
    }
}
