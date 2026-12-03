package com.makemytour.review.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public class ReviewDtos {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ReviewReplyDto {
        private Long id;
        private Long reviewId;
        private Long userId;
        private String authorName;
        private String replyText;
        private boolean seededDemo;
        private boolean owner;
        @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
        private LocalDateTime createdAt;
        @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
        private LocalDateTime updatedAt;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ReviewDto {
        private Long id;
        private String targetType;
        private Long flightId;
        private Long hotelId;
        private String targetLabel;
        private Long userId;
        private String authorName;
        private int rating;
        private String title;
        private String comment;
        private boolean verifiedBooking;
        private boolean seededDemo;
        private int helpfulCount;
        private boolean votedHelpfulByMe;
        private boolean owner;
        private String status;
        private long reportCount;
        @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
        private LocalDateTime createdAt;
        @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
        private LocalDateTime updatedAt;
        private List<ReviewReplyDto> replies;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RatingSummaryDto {
        private BigDecimal averageRating;
        private long totalReviews;
        private Map<Integer, Long> distribution;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ReviewListResponseDto {
        private RatingSummaryDto summary;
        private List<ReviewDto> content;
        private int page;
        private int size;
        private long totalElements;
        private int totalPages;
        private boolean canUserReview;
        private String eligibilityMessage;
    }

    @Data
    public static class CreateReviewRequest {
        @NotBlank(message = "Target type is required (FLIGHT or HOTEL)")
        private String targetType;
        @NotNull(message = "Target ID is required")
        private Long targetId;
        private Long bookingId;
        @Min(value = 1, message = "Rating must be between 1 and 5")
        @Max(value = 5, message = "Rating must be between 1 and 5")
        private int rating;
        @Size(max = 120, message = "Title cannot exceed 120 characters")
        private String title;
        @NotBlank(message = "Review text is required")
        @Size(min = 20, max = 1000, message = "Review must be between 20 and 1000 characters")
        private String comment;
    }

    @Data
    public static class UpdateReviewRequest {
        @Min(value = 1, message = "Rating must be between 1 and 5")
        @Max(value = 5, message = "Rating must be between 1 and 5")
        private int rating;
        @Size(max = 120, message = "Title cannot exceed 120 characters")
        private String title;
        @NotBlank(message = "Review text is required")
        @Size(min = 20, max = 1000, message = "Review must be between 20 and 1000 characters")
        private String comment;
    }

    @Data
    public static class ReviewReplyRequest {
        @NotBlank(message = "Reply text is required")
        @Size(max = 500, message = "Reply cannot exceed 500 characters")
        private String replyText;
    }

    @Data
    public static class ReportReviewRequest {
        @NotBlank(message = "Report reason is required")
        private String reason;
        @Size(max = 500, message = "Comments cannot exceed 500 characters")
        private String comments;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ReviewReportDto {
        private Long id;
        private Long reviewId;
        private String reporterName;
        private String reason;
        private String comments;
        @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
        private LocalDateTime createdAt;
    }
}
