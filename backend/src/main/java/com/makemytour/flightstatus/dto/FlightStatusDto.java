package com.makemytour.flightstatus.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.makemytour.flightstatus.enums.FlightStatusEnum;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FlightStatusDto {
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
    private LocalDateTime revisedDeparture;

    @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
    private LocalDateTime scheduledArrival;

    @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
    private LocalDateTime estimatedArrival;

    @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
    private LocalDateTime actualArrival;

    private FlightStatusEnum status;
    private String statusDisplay;
    private int delayMinutes;
    private String delayReason;
    private String cancellationReason;
    private String terminal;
    private String gate;
    private String baggageBelt;
    private int progressPercentage;
    private long eventVersion;

    @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
    private LocalDateTime lastUpdatedAt;
}
