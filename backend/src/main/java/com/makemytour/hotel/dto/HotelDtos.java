package com.makemytour.hotel.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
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

public class HotelDtos {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RoomImageDto {
        private Long id;
        private String imageUrl;
        private String caption;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RoomTypeDto {
        private Long id;
        private Long hotelId;
        private String roomName;
        private String roomCategory;
        private String description;
        private int maxAdults;
        private int maxChildren;
        private String bedConfiguration;
        private int roomSizeSqft;
        private String roomView;
        private String upgradedFromRoomName;
        private String preferenceSnapshot;
        private String mealPlan;
        private boolean breakfastIncluded;
        private BigDecimal pricePerNight;
        private BigDecimal effectivePricePerNight;
        private BigDecimal taxesPerNight;
        private BigDecimal baseStayAmount;
        private BigDecimal taxesForStay;
        private BigDecimal serviceFee;
        private BigDecimal totalStayPrice;
        private int totalInventory;
        private int availableRoomsForStay;
        private boolean bookable;
        private String imageUrl;
        private List<RoomImageDto> roomImages;
        private List<String> amenities;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RoomPreferenceDto {
        private String preferredCategory;
        private String preferredBedConfig;
        private String preferredView;
        private List<String> preferredAmenities;
    }

    @Data
    public static class RoomPreferenceRequest {
        private String preferredCategory = "NONE";
        private String preferredBedConfig = "NONE";
        private String preferredView = "NONE";
        private List<String> preferredAmenities;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class HotelSearchResultDto {
        private Long id;
        private String name;
        private String shortDescription;
        private String destinationCity;
        private String locality;
        private String address;
        private String nearbyLandmark;
        private String propertyType;
        private int starRating;
        private BigDecimal guestRating;
        private String ratingLabel;
        private int reviewCount;
        private String primaryImageUrl;
        private List<String> galleryImages;
        private List<String> amenities;
        private String checkInTime;
        private String checkOutTime;
        private String cancellationPolicy;
        private boolean freeCancellation;
        private boolean breakfastIncluded;
        private String offerText;
        private BigDecimal offerDiscountPercent;
        private String startingRoomCategory;
        private BigDecimal startingPricePerNight;
        private BigDecimal discountedPricePerNight;
        private BigDecimal taxesAndFeesPerNight;
        private BigDecimal totalStayPrice;
        private int nights;
        private int availableRooms;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class HotelDetailsDto {
        private Long id;
        private String name;
        private String description;
        private String destinationCity;
        private String locality;
        private String address;
        private String nearbyLandmark;
        private String propertyType;
        private int starRating;
        private BigDecimal guestRating;
        private String ratingLabel;
        private int reviewCount;
        private String primaryImageUrl;
        private List<String> galleryImages;
        private List<String> amenities;
        private String checkInTime;
        private String checkOutTime;
        private String cancellationPolicy;
        private boolean freeCancellation;
        private String offerText;
        private BigDecimal offerDiscountPercent;
        private LocalDate checkIn;
        private LocalDate checkOut;
        private int nights;
        private int rooms;
        private int adults;
        private int children;
        private List<RoomTypeDto> roomTypes;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RoomAvailabilityDto {
        private Long roomTypeId;
        private LocalDate checkIn;
        private LocalDate checkOut;
        private int nights;
        private int requestedRooms;
        private int minAvailableRooms;
        private boolean available;
        private BigDecimal averagePricePerNight;
        private String message;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class HotelCouponDto {
        private String code;
        private String description;
        private String discountType;
        private BigDecimal discountValue;
        private BigDecimal maximumDiscount;
        private BigDecimal minimumBookingAmount;
        @JsonFormat(pattern = "yyyy-MM-dd")
        private LocalDate validFrom;
        @JsonFormat(pattern = "yyyy-MM-dd")
        private LocalDate validUntil;
        private boolean active;
    }

    @Data
    public static class ValidateHotelCouponRequest {
        @NotBlank(message = "Coupon code is required")
        private String code;
        @NotNull
        private Long hotelId;
        @NotNull
        private Long roomTypeId;
        @NotNull
        private LocalDate checkIn;
        @NotNull
        private LocalDate checkOut;
        @Min(1) @Max(10)
        private int roomCount = 1;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ValidateHotelCouponResponse {
        private boolean valid;
        private String code;
        private String message;
        private BigDecimal discountAmount;
    }

    @Data
    public static class HotelBookingPreviewRequest {
        @NotNull
        private Long hotelId;
        @NotNull
        private Long roomTypeId;
        @NotNull
        private LocalDate checkIn;
        @NotNull
        private LocalDate checkOut;
        @Min(1) @Max(10)
        private int roomCount = 1;
        @Min(1) @Max(30)
        private int adultCount = 1;
        @Min(0) @Max(20)
        private int childCount = 0;
        private String couponCode;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class HotelFareSummaryDto {
        private Long hotelId;
        private String hotelName;
        private String hotelLocation;
        private String hotelAddress;
        private Long roomTypeId;
        private String roomName;
        private String roomCategory;
        private String bedConfiguration;
        private int roomSizeSqft;
        private String roomView;
        private String upgradedFromRoomName;
        private String preferenceSnapshot;
        private String mealPlan;
        private String cancellationPolicy;
        @JsonFormat(pattern = "yyyy-MM-dd")
        private LocalDate checkIn;
        @JsonFormat(pattern = "yyyy-MM-dd")
        private LocalDate checkOut;
        private int nights;
        private int roomCount;
        private int adultCount;
        private int childCount;
        private int availableRooms;
        private boolean available;
        private BigDecimal pricePerNight;
        private BigDecimal baseAmount;
        private String offerText;
        private BigDecimal propertyDiscountAmount;
        private String couponCode;
        private BigDecimal couponDiscountAmount;
        private BigDecimal totalDiscountAmount;
        private BigDecimal serviceFee;
        private BigDecimal taxRatePercent;
        private BigDecimal taxAmount;
        private BigDecimal totalAmount;
    }

    @Data
    public static class HotelGuestInput {
        @NotBlank(message = "Guest name is required")
        private String guestName;
        private String email;
        private String phone;
        private String guestType = "ADULT";
        @Min(1)
        private int roomNumber = 1;
    }

    @Data
    public static class CreateHotelBookingRequest {
        @NotNull
        private Long hotelId;
        @NotNull
        private Long roomTypeId;
        @NotNull
        private LocalDate checkIn;
        @NotNull
        private LocalDate checkOut;
        @Min(1) @Max(10)
        private int roomCount = 1;
        @Min(1) @Max(30)
        private int adultCount = 1;
        @Min(0) @Max(20)
        private int childCount = 0;
        private String couponCode;
        @NotBlank(message = "Primary contact name is required")
        private String contactName;
        @NotBlank(message = "Contact email is required")
        @Email
        private String contactEmail;
        @NotBlank(message = "Contact phone is required")
        private String contactPhone;
        @Size(max = 500)
        private String specialRequests;
        private String upgradedFromRoomName;
        private String preferenceSnapshot;
        @Valid
        @NotEmpty(message = "At least one guest is required")
        private List<HotelGuestInput> guests;
    }

    @Data
    public static class SimulateHotelPaymentRequest {
        @NotBlank(message = "Payment method is required")
        private String paymentMethod; // UPI, CARD, NET_BANKING
        @NotBlank(message = "Payment outcome is required")
        private String outcome; // SUCCESS, FAILED, CANCELLED
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class HotelBookingResponseDto {
        private Long id;
        private String bookingReference;
        private String invoiceNumber;
        private String bookingStatus;
        private String paymentStatus;
        private Long hotelId;
        private String hotelName;
        private String hotelCity;
        private String hotelLocality;
        private String hotelAddress;
        private String hotelImageUrl;
        private Long roomTypeId;
        private String roomName;
        private String roomCategory;
        private String bedConfiguration;
        private int roomSizeSqft;
        private String roomView;
        private String upgradedFromRoomName;
        private String preferenceSnapshot;
        private String mealPlan;
        private String checkInTime;
        private String checkOutTime;
        @JsonFormat(pattern = "yyyy-MM-dd")
        private LocalDate checkIn;
        @JsonFormat(pattern = "yyyy-MM-dd")
        private LocalDate checkOut;
        private int nights;
        private int roomCount;
        private int adultCount;
        private int childCount;
        private BigDecimal pricePerNight;
        private BigDecimal baseAmount;
        private BigDecimal propertyDiscountAmount;
        private String couponCode;
        private BigDecimal couponDiscountAmount;
        private BigDecimal discountAmount;
        private BigDecimal serviceFee;
        private BigDecimal taxAmount;
        private BigDecimal totalAmount;
        private String contactName;
        private String contactEmail;
        private String contactPhone;
        private String specialRequests;
        private String cancellationPolicy;
        private String paymentMethod;
        private String paymentReference;
        @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
        private LocalDateTime createdAt;
        private List<HotelGuestInput> guests;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class HotelInvoiceDto {
        private String invoiceNumber;
        private String bookingReference;
        @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
        private LocalDateTime invoiceDate;
        private String hotelName;
        private String hotelAddress;
        private String roomName;
        private String roomCategory;
        private String bedConfiguration;
        private String roomView;
        private String upgradedFromRoomName;
        private String mealPlan;
        @JsonFormat(pattern = "yyyy-MM-dd")
        private LocalDate checkIn;
        @JsonFormat(pattern = "yyyy-MM-dd")
        private LocalDate checkOut;
        private int nights;
        private int roomCount;
        private int adultCount;
        private int childCount;
        private String contactName;
        private String contactEmail;
        private String contactPhone;
        private List<HotelGuestInput> guests;
        private BigDecimal pricePerNight;
        private BigDecimal baseAmount;
        private BigDecimal propertyDiscountAmount;
        private String couponCode;
        private BigDecimal couponDiscountAmount;
        private BigDecimal serviceFee;
        private BigDecimal taxAmount;
        private BigDecimal totalPaid;
        private String paymentMethod;
        private String paymentStatus;
        private String paymentReference;
        private String cancellationPolicy;
    }
}
