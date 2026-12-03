package com.shopora.ecommerce.multiverse.service;

import com.shopora.ecommerce.multiverse.modal.Home;
import com.shopora.ecommerce.multiverse.modal.HomeCategory;

import java.util.List;

public interface HomeService {
    public Home createHomePageData(List<HomeCategory> allCategories);

}
