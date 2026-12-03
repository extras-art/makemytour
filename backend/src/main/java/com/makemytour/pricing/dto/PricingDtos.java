package com.makemytour.pricing.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public class PricingDtos {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PricingFactorDto {
        private String label;
        private int adjustmentPercent;
        private BigDecimal multiplier;
        private String reason;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PriceBreakdownDto {
        private Long flightId;
        private String flightNumber;
        private String cabinClass;
        private BigDecimal baseFare;
        private BigDecimal demandMultiplier;
        private BigDecimal seasonalMultiplier;
        private BigDecimal availabilityMultiplier;
        private BigDecimal combinedMultiplier;
        private BigDecimal dynamicAdjustment;
        private BigDecimal currentFare;
        private BigDecimal minBoundaryFare;
        private BigDecimal maxBoundaryFare;
        private int priceChangePercent;
        private List<PricingFactorDto> factors;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PriceHistoryPointDto {
        private String date;
        private BigDecimal baseFare;
        private BigDecimal calculatedFare;
        private String reason;

        @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
        private LocalDateTime recordedAt;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PriceHistoryResponseDto {
        private Long flightId;
        private String flightNumber;
        private String cabinClass;
        private int days;
        private BigDecimal currentPrice;
        private BigDecimal minPrice;
        private BigDecimal maxPrice;
        private BigDecimal averagePrice;
        private List<PriceHistoryPointDto> points;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PriceFreezeDto {
        private Long id;
        private String lockCode;
        private Long flightId;
        private String flightNumber;
        private String cabinClass;
        private BigDecimal lockedUnitFare;
        private BigDecimal originalUnitFare;

        @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
        private LocalDateTime createdAt;

        @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
        private LocalDateTime expiresAt;

        private long remainingSeconds;
        private boolean active;
        private boolean expired;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PricingRuleDto {
        private BigDecimal holidayMultiplier;
        private BigDecimal peakDemandMultiplier;
        private BigDecimal lowSeatMultiplier;
        private int lowSeatThreshold;
        private BigDecimal minMultiplier;
        private BigDecimal maxMultiplier;
        private boolean forceHolidayMode;
        private boolean forceHighDemandMode;
        private BigDecimal passengerServiceFee;
        private BigDecimal convenienceFee;
        private BigDecimal gstRatePercent;
    }

    @Data
    public static class UpdatePricingRuleRequest {
        @DecimalMin("1.00") @DecimalMax("2.00")
        private BigDecimal holidayMultiplier;
        @DecimalMin("1.00") @DecimalMax("2.00")
        private BigDecimal peakDemandMultiplier;
        @DecimalMin("1.00") @DecimalMax("2.00")
        private BigDecimal lowSeatMultiplier;
        @Min(1)
        private Integer lowSeatThreshold;
        @DecimalMin("0.50") @DecimalMax("1.00")
        private BigDecimal minMultiplier;
        @DecimalMin("1.00") @DecimalMax("3.00")
        private BigDecimal maxMultiplier;
        private Boolean forceHolidayMode;
        private Boolean forceHighDemandMode;
        @DecimalMin("0.00")
        private BigDecimal passengerServiceFee;
        @DecimalMin("0.00")
        private BigDecimal convenienceFee;
        @DecimalMin("0.00") @DecimalMax("28.00")
        private BigDecimal gstRatePercent;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class HolidayDto {
        private Long id;
        private String holidayName;
        private LocalDate startDate;
        private LocalDate endDate;
        private BigDecimal multiplier;
        private boolean active;
    }

    @Data
    public static class CreateHolidayRequest {
        @NotBlank
        private String holidayName;
        @NotNull
        private LocalDate startDate;
        @NotNull
        private LocalDate endDate;
        @DecimalMin("1.00") @DecimalMax("2.00")
        private BigDecimal multiplier = new BigDecimal("1.20");
    }
}
