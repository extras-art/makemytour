package com.makemytour.recommendation.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public class RecommendationDtos {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RecommendedHotelDto {
        private Long id;
        private String name;
        private String location;
        private String propertyType;
        private BigDecimal guestRating;
        private BigDecimal pricePerNight;
        private String shortDescription;
        private String imageUrl;
        private String reason;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PopularDestinationDto {
        private String name;
        private String searchQuery;
        private String imageUrl;
        private String shortDescription;
        private String reason;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RecommendedFlightDto {
        private Long id;
        private String airline;
        private String flightNumber;
        private String originCity;
        private String originCode;
        private String destinationCity;
        private String destinationCode;
        @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
        private LocalDateTime scheduledDeparture;
        @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
        private LocalDateTime scheduledArrival;
        private int durationMinutes;
        private BigDecimal fare;
        private int availableSeats;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RecommendationsResponseDto {
        private List<RecommendedHotelDto> hotels;
        private List<PopularDestinationDto> destinations;
        private List<RecommendedFlightDto> flights;
    }
}
