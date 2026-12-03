package com.makemytour.review.controller;

import com.makemytour.review.dto.ReviewDtos.ReviewDto;
import com.makemytour.review.dto.ReviewDtos.ReviewReportDto;
import com.makemytour.review.service.ReviewService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/reviews")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class AdminReviewController {

    private final ReviewService reviewService;

    @GetMapping
    public ResponseEntity<Page<ReviewDto>> listReviews(
        @RequestParam(required = false) String status,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "15") int size
    ) {
        return ResponseEntity.ok(reviewService.searchAdminReviews(status, page, size));
    }

    @PostMapping("/{reviewId}/hide")
    public ResponseEntity<ReviewDto> hideReview(@PathVariable Long reviewId) {
        return ResponseEntity.ok(reviewService.hideReview(reviewId));
    }

    @PostMapping("/{reviewId}/restore")
    public ResponseEntity<ReviewDto> restoreReview(@PathVariable Long reviewId) {
        return ResponseEntity.ok(reviewService.restoreReview(reviewId));
    }

    @DeleteMapping("/{reviewId}")
    public ResponseEntity<Void> removeReview(@PathVariable Long reviewId) {
        reviewService.deleteReviewByAdmin(reviewId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{reviewId}/reports")
    public ResponseEntity<List<ReviewReportDto>> getReports(@PathVariable Long reviewId) {
        return ResponseEntity.ok(reviewService.getReportsForReview(reviewId));
    }
}
