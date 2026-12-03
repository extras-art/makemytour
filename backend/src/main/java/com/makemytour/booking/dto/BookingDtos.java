package com.makemytour.booking.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public class BookingDtos {

    @Data
    public static class PassengerInput {
        @NotBlank(message = "Passenger full name is required")
        @Size(min = 2, max = 120)
        private String fullName;

        @Min(value = 1, message = "Age must be at least 1")
        @Max(value = 120, message = "Age must be at most 120")
        private int age;

        @NotBlank(message = "Gender is required")
        private String gender;

        private Long seatId;
    }

    @Data
    public static class BookingPreviewRequest {
        @NotNull(message = "Flight ID is required")
        private Long flightId;
        private String cabinClass = "ECONOMY";
        @Min(1) @Max(9)
        private int passengerCount = 1;
        private String lockCode;
        private String couponCode;
        private List<Long> seatIds;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class FareSummaryDto {
        private Long flightId;
        private String flightNumber;
        private String airline;
        private String originCity;
        private String originCode;
        private String destinationCity;
        private String destinationCode;
        private LocalDateTime scheduledDeparture;
        private LocalDateTime scheduledArrival;
        private String cabinClass;
        private int passengerCount;
        private BigDecimal baseFareUnit;
        private BigDecimal currentFareUnit;
        private boolean priceFreezeApplied;
        private String lockCode;
        private BigDecimal lockedUnitFare;
        @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
        private LocalDateTime freezeExpiresAt;
        private BigDecimal baseFareTotal;
        private BigDecimal dynamicAdjustmentTotal;
        private BigDecimal subtotal;
        private String couponCode;
        private BigDecimal discountAmount;
        private BigDecimal passengerServiceFee;
        private BigDecimal convenienceFee;
        private BigDecimal gstRatePercent;
        private BigDecimal gstAmount;
        private BigDecimal seatChargesTotal;
        private BigDecimal totalPayable;
    }

    @Data
    public static class CreateBookingRequest {
        @NotNull(message = "Flight ID is required")
        private Long flightId;
        private String cabinClass = "ECONOMY";
        private String lockCode;
        private String couponCode;

        @NotBlank(message = "Contact email is required")
        @Email(message = "Valid contact email is required")
        private String contactEmail;

        @NotBlank(message = "Contact phone is required")
        @Size(min = 7, max = 20, message = "Valid mobile number is required")
        private String contactPhone;

        @NotEmpty(message = "At least one passenger is required")
        @Size(max = 9, message = "Maximum 9 passengers allowed")
        @Valid
        private List<PassengerInput> passengers;
    }

    @Data
    public static class SimulatePaymentRequest {
        @NotBlank(message = "Payment method is required")
        private String paymentMethod; // UPI, CARD, NET_BANKING

        @NotBlank(message = "Payment outcome is required")
        private String outcome; // SUCCESS, FAILED, CANCELLED
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PassengerDto {
        private Long id;
        private String fullName;
        private int age;
        private String gender;
        private BigDecimal allocatedFare;
        private String passengerStatus;
        private Long seatId;
        private String seatNumber;
        private String seatCategory;
        private BigDecimal seatCharge;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class BookingResponseDto {
        private Long id;
        private String bookingReference;
        private String invoiceNumber;
        private String bookingStatus;
        private Long flightId;
        private String flightNumber;
        private String airline;
        private String originCity;
        private String originCode;
        private String destinationCity;
        private String destinationCode;
        @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
        private LocalDateTime scheduledDeparture;
        @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
        private LocalDateTime scheduledArrival;
        private String cabinClass;
        private int passengerCount;
        private String contactEmail;
        private String contactPhone;
        private String couponCode;
        private BigDecimal baseFareTotal;
        private BigDecimal dynamicAdjustmentTotal;
        private BigDecimal subtotal;
        private BigDecimal discountAmount;
        private BigDecimal passengerServiceFee;
        private BigDecimal convenienceFee;
        private BigDecimal gstAmount;
        private BigDecimal seatChargesTotal;
        private BigDecimal totalPayable;
        private String paymentMethod;
        private String paymentStatus;
        private String paymentReference;
        @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
        private LocalDateTime createdAt;
        private List<PassengerDto> passengers;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class InvoiceDto {
        private String invoiceNumber;
        private String bookingReference;
        @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
        private LocalDateTime invoiceDate;
        private String flightNumber;
        private String airline;
        private String origin;
        private String destination;
        @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
        private LocalDateTime departureTime;
        @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
        private LocalDateTime arrivalTime;
        private String cabinClass;
        private List<PassengerDto> passengers;
        private String contactEmail;
        private String contactPhone;
        private BigDecimal baseFare;
        private BigDecimal dynamicAdjustment;
        private BigDecimal subtotal;
        private String couponCode;
        private BigDecimal discountAmount;
        private BigDecimal passengerServiceFee;
        private BigDecimal convenienceFee;
        private BigDecimal taxes;
        private BigDecimal seatChargesTotal;
        private BigDecimal totalPaid;
        private String paymentMethod;
        private String paymentStatus;
        private String paymentReference;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CouponDto {
        private String code;
        private String description;
        private String discountType;
        private BigDecimal discountValue;
        private BigDecimal minOrderAmount;
        private BigDecimal maxDiscount;
    }
}
