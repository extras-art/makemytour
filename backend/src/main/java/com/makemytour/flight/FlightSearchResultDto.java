package com.makemytour.flight;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.makemytour.flightstatus.enums.FlightStatusEnum;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FlightSearchResultDto {
    private Long id;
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

    private int durationMinutes;
    private BigDecimal originalFare;
    private BigDecimal price;
    private int priceChangePercent;
    private String pricingReason;
    private String cabinClass;
    private int availableSeats;
    private FlightStatusEnum status;
    private String statusDisplay;
    private String terminal;
    private String gate;
}
