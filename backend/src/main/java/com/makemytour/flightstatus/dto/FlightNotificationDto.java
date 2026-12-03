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
public class FlightNotificationDto {
    private Long id;
    private String flightNumber;
    private String title;
    private String message;
    private FlightStatusEnum status;
    private boolean read;

    @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
    private LocalDateTime createdAt;
}
