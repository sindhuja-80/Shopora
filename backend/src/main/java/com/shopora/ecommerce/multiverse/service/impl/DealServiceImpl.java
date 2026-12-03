package com.shopora.ecommerce.multiverse.service.impl;

import com.shopora.ecommerce.multiverse.modal.Deal;
import com.shopora.ecommerce.multiverse.modal.HomeCategory;
import com.shopora.ecommerce.multiverse.modal.HomeCategorySection;
import com.shopora.ecommerce.multiverse.repository.DealRepository;
import com.shopora.ecommerce.multiverse.repository.HomeCategoryRepository;
import com.shopora.ecommerce.multiverse.service.DealService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
@Service
@RequiredArgsConstructor

public class DealServiceImpl implements DealService {
    private final DealRepository dealRepository;
    private final HomeCategoryRepository homeCategoryRepository;

    @Override
    public List<Deal> getDeals() {
        return dealRepository.findAll();
    }

    @Override
    public Deal createDeal(Deal deal) {
        validateDiscount(deal.getDiscount());
        if (deal.getCategory() == null) {
            throw new IllegalArgumentException("A deal category is required.");
        }
        HomeCategory category = homeCategoryRepository.findById(deal.getCategory().getId())
                .orElseThrow(() -> new IllegalArgumentException("The selected deal category does not exist."));
        if (category.getSection() != HomeCategorySection.DEALS) {
            throw new IllegalArgumentException("Select a category configured for deals.");
        }
        deal.setCategory(category);
        return dealRepository.save(deal);
    }

    @Override
    public Deal updateDeal(Deal deal,Long id) throws Exception {
        Deal existingDeal=dealRepository.findById(id).orElse(null);
        HomeCategory category = deal.getCategory() == null
                ? null
                : homeCategoryRepository.findById(deal.getCategory().getId())
                        .orElseThrow(() -> new IllegalArgumentException("The selected deal category does not exist."));
        if(existingDeal!=null){
            if(deal.getDiscount()!=null){
                validateDiscount(deal.getDiscount());
                existingDeal.setDiscount(deal.getDiscount());
            }
            if (category!=null){
                if (category.getSection() != HomeCategorySection.DEALS) {
                    throw new IllegalArgumentException("Select a category configured for deals.");
                }
                existingDeal.setCategory(category);
            }
            return dealRepository.save(existingDeal);
        }
        throw new Exception("Deal Not Found");
    }

    @Override
    public void deleteDeal(Long id) throws Exception {
Deal deal=dealRepository.findById(id).orElseThrow(()->new Exception("deal not found"));
dealRepository.delete(deal);
    }

    private void validateDiscount(Integer discount) {
        if (discount == null || discount < 1 || discount > 100) {
            throw new IllegalArgumentException("Deal discount must be between 1 and 100 percent.");
        }
    }
}
