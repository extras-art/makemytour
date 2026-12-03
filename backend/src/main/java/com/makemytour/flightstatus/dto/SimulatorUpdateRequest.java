package com.makemytour.flightstatus.dto;

import com.makemytour.flightstatus.enums.FlightStatusEnum;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class SimulatorUpdateRequest {
    @NotNull(message = "Target status is required")
    private FlightStatusEnum status;
    private Integer delayMinutes;
    private String reason;
    private Integer etaOffsetMinutes;
}
