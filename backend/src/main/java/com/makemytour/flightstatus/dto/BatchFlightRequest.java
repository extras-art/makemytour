package com.makemytour.flightstatus.dto;

import lombok.Data;

import java.util.ArrayList;
import java.util.List;

@Data
public class BatchFlightRequest {
    private List<String> flightNumbers = new ArrayList<>();
}
