package com.makemytour.seat.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public class SeatDtos {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SeatDto {
        private Long id;
        private String seatNumber;
        private int rowNumber;
        private String seatLetter;
        private String cabinClass;
        private String seatCategory;
        private String positionType;
        private BigDecimal price;
        private boolean exitRow;
        private boolean nonReclining;
        private String status; // AVAILABLE, OCCUPIED, BLOCKED, HELD
        private boolean heldByCurrentSession;
        private LocalDateTime holdExpiresAt;
        private boolean matchesPreference;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SeatMapResponseDto {
        private Long flightId;
        private String flightNumber;
        private String airline;
        private String originCode;
        private String destinationCode;
        private String aircraftName;
        private String layoutCode;
        private String cabinConfig;
        private int totalRows;
        private int availableCount;
        private int occupiedCount;
        private String savedPreference;
        private List<SeatDto> seats;
    }

    @Data
    public static class SeatHoldRequest {
        @NotNull
        private Long seatId;
        private String sessionId;
    }

    @Data
    public static class ValidateSeatSelectionRequest {
        @NotEmpty
        private List<Long> seatIds;
        private String sessionId;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SeatSelectionValidationDto {
        private boolean valid;
        private List<Long> unavailableSeatIds;
        private List<SeatDto> selectedSeats;
        private BigDecimal totalSeatCharges;
        private String message;
    }

    @Data
    public static class SeatPreferenceRequest {
        @NotBlank
        private String preferredPosition; // WINDOW, AISLE, EXTRA_LEGROOM, NONE
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SeatPreferenceDto {
        private String preferredPosition;
    }
}
