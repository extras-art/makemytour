package com.makemytour.review.repository;

import com.makemytour.review.entity.ReviewHelpfulVote;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ReviewHelpfulVoteRepository extends JpaRepository<ReviewHelpfulVote, Long> {
    boolean existsByReviewIdAndUserId(Long reviewId, Long userId);
    Optional<ReviewHelpfulVote> findByReviewIdAndUserId(Long reviewId, Long userId);

    @Query("SELECT v.review.id FROM ReviewHelpfulVote v WHERE v.review.id IN :reviewIds AND v.user.id = :userId")
    List<Long> findVotedReviewIds(@Param("reviewIds") List<Long> reviewIds, @Param("userId") Long userId);
}
