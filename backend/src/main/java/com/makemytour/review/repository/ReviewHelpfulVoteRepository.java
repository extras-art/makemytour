package com.makemytour.review.repository;

import com.makemytour.review.entity.ReviewHelpfulVote;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ReviewHelpfulVoteRepository extends JpaRepository<ReviewHelpfulVote, Long> {
    boolean existsByReviewIdAndUserId(Long reviewId, Long userId);
    Optional<ReviewHelpfulVote> findByReviewIdAndUserId(Long reviewId, Long userId);
}
