package com.makemytour.review.repository;

import com.makemytour.review.entity.ReviewReport;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ReviewReportRepository extends JpaRepository<ReviewReport, Long> {
    long countByReviewId(Long reviewId);
    boolean existsByReviewIdAndReporterUserId(Long reviewId, Long reporterUserId);
    List<ReviewReport> findByReviewIdOrderByCreatedAtDesc(Long reviewId);
}
