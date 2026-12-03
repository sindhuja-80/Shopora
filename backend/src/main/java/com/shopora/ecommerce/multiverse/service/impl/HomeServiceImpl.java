package com.shopora.ecommerce.multiverse.service.impl;

import com.shopora.ecommerce.multiverse.modal.Deal;
import com.shopora.ecommerce.multiverse.modal.Home;
import com.shopora.ecommerce.multiverse.modal.HomeCategory;
import com.shopora.ecommerce.multiverse.modal.HomeCategorySection;
import com.shopora.ecommerce.multiverse.repository.DealRepository;
import com.shopora.ecommerce.multiverse.service.HomeService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;
@Service
@RequiredArgsConstructor
public class HomeServiceImpl implements HomeService {
    private final DealRepository dealRepository;
    @Override
    public Home createHomePageData(List<HomeCategory> allCategories) {
        List<HomeCategory> gridCategories=allCategories.stream().filter(category->category.getSection()== HomeCategorySection.GRID).collect(Collectors.toList());

        List<HomeCategory> shopByCategories=allCategories.stream().filter(category->category.getSection()== HomeCategorySection.SHOP_BY_CATEGORIES).collect(Collectors.toList());

        List<HomeCategory> electirsCategories=allCategories.stream().filter(category->category.getSection()== HomeCategorySection.ELECTRIC_CATEGORIES).collect(Collectors.toList());

        List<HomeCategory> dealCategories=allCategories.stream().filter(category->category.getSection()== HomeCategorySection.DEALS).collect(Collectors.toList());

        List<Deal> createdDeals=new ArrayList<>();
        if (dealRepository.findAll().isEmpty()){
            List<Deal> deals=allCategories.stream()
                    .filter(category->category.getSection()==HomeCategorySection.DEALS)
                    .map(category -> {
                        Deal deal = new Deal();
                        deal.setDiscount(10);
                        deal.setCategory(category);
                        return deal;
                    })
                    .collect(Collectors.toList());
            createdDeals=dealRepository.saveAll(deals);
        }else createdDeals=dealRepository.findAll();

        Home home=new Home();
        home.setGrid(gridCategories);
        home.setShopByCategory(shopByCategories);
        home.setElectricCategories(electirsCategories);
        home.setDeals(createdDeals);
        home.setDealCategories(dealCategories);
        return home;
    }
}
