package com.shopora.ecommerce.multiverse.service.impl;

import com.shopora.ecommerce.multiverse.modal.Review;
import com.shopora.ecommerce.multiverse.modal.User;
import com.shopora.ecommerce.multiverse.repository.ReviewRepository;
import org.junit.jupiter.api.Test;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.*;

class ReviewServiceImplTest {
    @Test
    void onlyReviewOwnerCanDeleteReview() throws Exception {
        ReviewRepository repository = mock(ReviewRepository.class);
        ReviewServiceImpl service = new ReviewServiceImpl(repository);
        User author = new User();
        author.setId(7L);
        Review review = new Review();
        review.setUser(author);
        when(repository.findById(12L)).thenReturn(Optional.of(review));

        assertDoesNotThrow(() -> service.deleteReview(12L, 7L));
        verify(repository).delete(review);

        clearInvocations(repository);
        assertThrows(Exception.class, () -> service.deleteReview(12L, 8L));
        verify(repository, never()).delete(review);
    }
}
