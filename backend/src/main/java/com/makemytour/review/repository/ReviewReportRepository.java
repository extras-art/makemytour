package com.makemytour.review.repository;

import com.makemytour.review.entity.ReviewReport;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ReviewReportRepository extends JpaRepository<ReviewReport, Long> {
    long countByReviewId(Long reviewId);
    boolean existsByReviewIdAndReporterUserId(Long reviewId, Long reporterUserId);
    List<ReviewReport> findByReviewIdOrderByCreatedAtDesc(Long reviewId);

    @Query("SELECT rep.review.id, COUNT(rep) FROM ReviewReport rep WHERE rep.review.id IN :reviewIds GROUP BY rep.review.id")
    List<Object[]> countReportsByReviewIds(@Param("reviewIds") List<Long> reviewIds);
}
