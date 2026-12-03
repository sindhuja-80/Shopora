package com.shopora.ecommerce.multiverse.response;

import com.shopora.ecommerce.multiverse.modal.Category;
import com.shopora.ecommerce.multiverse.modal.Product;
import com.shopora.ecommerce.multiverse.modal.Seller;

import java.net.URI;
import java.util.List;

public record ProductResponse(
        long id,
        String title,
        String description,
        int mrpPrice,
        int sellingPrice,
        int quantity,
        String color,
        List<String> images,
        int numRatings,
        CategoryResponse category,
        PublicSellerResponse seller,
        String sizes
) {
    public static ProductResponse from(Product product) {
        return new ProductResponse(
                product.getId(),
                product.getTitle(),
                product.getDescription(),
                product.getMrpPrice(),
                product.getSellingPrice(),
                product.getQuantity(),
                product.getColor(),
                publicImageUrls(product.getImages()),
                product.getNumRatings(),
                CategoryResponse.from(product.getCategory()),
                PublicSellerResponse.from(product.getSeller()),
                product.getSizes()
        );
    }

    public static List<String> publicImageUrls(List<String> images) {
        if (images == null) {
            return List.of();
        }

        return images.stream()
                .filter(ProductResponse::isPublicHttpsUrl)
                .toList();
    }

    private static boolean isPublicHttpsUrl(String value) {
        if (value == null || value.isBlank()) {
            return false;
        }

        try {
            URI uri = URI.create(value);
            return "https".equalsIgnoreCase(uri.getScheme())
                    && uri.isAbsolute()
                    && uri.getHost() != null
                    && uri.getUserInfo() == null;
        } catch (IllegalArgumentException exception) {
            return false;
        }
    }

    public record CategoryResponse(
            long id,
            String categoryId,
            String name,
            Integer level,
            CategoryResponse parentCategory
    ) {
        private static CategoryResponse from(Category category) {
            if (category == null) {
                return null;
            }

            return new CategoryResponse(
                    category.getId(),
                    category.getCategoryId(),
                    category.getName(),
                    category.getLevel(),
                    from(category.getParentCategory())
            );
        }
    }

    public record PublicSellerResponse(
            String sellerName,
            PublicBusinessDetails businessDetails
    ) {
        private static PublicSellerResponse from(Seller seller) {
            if (seller == null) {
                return null;
            }

            var businessDetails = seller.getBusinessDetails();
            return new PublicSellerResponse(
                    seller.getSellerName(),
                    businessDetails == null
                            ? null
                            : new PublicBusinessDetails(
                                    businessDetails.getBusinessName(),
                                    businessDetails.getLogo(),
                                    businessDetails.getBanner()
                            )
            );
        }
    }

    public record PublicBusinessDetails(
            String businessName,
            String logo,
            String banner
    ) {
    }
}
