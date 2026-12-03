package com.makemytour.refund.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.makemytour.booking.dto.BookingDtos.PassengerDto;
import com.makemytour.refund.enums.CancellationScopeEnum;
import com.makemytour.refund.enums.RefundStatusEnum;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public class RefundDtos {

    @Data
    public static class CancelPreviewRequest {
        private List<Long> passengerIds;
    }

    @Data
    public static class CancelBookingRequest {
        @NotBlank(message = "Cancellation reason is required")
        private String reason;
        @Size(max = 500)
        private String comments;
        private List<Long> passengerIds;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CancellationPreviewDto {
        private boolean eligible;
        private String ineligibilityReason;
        private Long bookingId;
        private String bookingReference;
        private String flightNumber;
        private String airline;
        private String origin;
        private String destination;
        @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
        private LocalDateTime departureTime;
        private CancellationScopeEnum cancellationScope;
        private int policyVersion;
        private String policyName;
        private BigDecimal originalPaidAmount;
        private BigDecimal eligiblePaidAmount;
        private BigDecimal refundPercentage;
        private BigDecimal calculatedRefundAmount;
        private BigDecimal cancellationDeduction;
        private String eligibilityExplanation;
        private List<PassengerDto> passengers;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RefundDto {
        private Long id;
        private String refundReference;
        private Long bookingId;
        private String bookingReference;
        private String flightNumber;
        private String airline;
        private String origin;
        private String destination;
        private String customerEmail;
        private String customerName;
        private String cancellationReason;
        private String comments;
        private CancellationScopeEnum cancellationScope;
        @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
        private LocalDateTime cancellationDate;
        private BigDecimal amount;
        private String currency;
        private RefundStatusEnum status;
        private String paymentMethod;
        private String originalPaymentReference;
        @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
        private LocalDateTime initiatedAt;
        @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
        private LocalDateTime processedAt;
        @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
        private LocalDateTime completedAt;
        @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
        private LocalDateTime expectedCompletionAt;
        @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
        private LocalDateTime lastUpdatedAt;
        private String failureReason;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CancellationResponseDto {
        private Long id;
        private String cancellationReference;
        private Long bookingId;
        private String bookingReference;
        private String cancellationReason;
        private String comments;
        private CancellationScopeEnum cancellationScope;
        private String status;
        @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
        private LocalDateTime requestedAt;
        private int policyVersion;
        private BigDecimal originalPaidAmount;
        private BigDecimal refundPercentage;
        private BigDecimal calculatedRefundAmount;
        private BigDecimal cancellationDeduction;
        private RefundDto refund;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RefundAuditLogDto {
        private Long id;
        private String fromStatus;
        private String toStatus;
        private Long actorUserId;
        private String action;
        private String details;
        @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
        private LocalDateTime createdAt;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AdminRefundSummaryDto {
        private long totalRequests;
        private long pendingCount;
        private long processingCount;
        private long completedCount;
        private long failedCount;
        private BigDecimal totalRefundAmount;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RefundPolicyTierDto {
        private Long id;
        private int minBookingAgeHours;
        private Integer maxBookingAgeHours;
        private BigDecimal refundPercentage;
        private BigDecimal fixedDeduction;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RefundPolicyDto {
        private Long id;
        private String policyName;
        private int version;
        private boolean enabled;
        private LocalDate effectiveDate;
        @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
        private LocalDateTime createdAt;
        private List<RefundPolicyTierDto> tiers;
    }

    @Data
    public static class CreateTierRequest {
        @Min(0)
        private int minBookingAgeHours;
        @Min(1)
        private Integer maxBookingAgeHours;
        @NotNull @DecimalMin("0.00") @DecimalMax("100.00")
        private BigDecimal refundPercentage;
        @DecimalMin("0.00")
        private BigDecimal fixedDeduction = BigDecimal.ZERO;
    }

    @Data
    public static class CreateRefundPolicyRequest {
        @NotBlank(message = "Policy name is required")
        private String policyName;
        @NotEmpty(message = "At least one tier is required")
        @Valid
        private List<CreateTierRequest> tiers;
        private boolean activateImmediately = false;
    }

    @Data
    public static class AdminProcessRefundRequest {
        private boolean simulateFailure = false;
        private String failureReason;
    }
}
