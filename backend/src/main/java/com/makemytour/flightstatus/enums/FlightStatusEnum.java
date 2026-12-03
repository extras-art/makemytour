package com.makemytour.flightstatus.enums;

public enum FlightStatusEnum {
    SCHEDULED("Scheduled"),
    ON_TIME("On Time"),
    DELAYED("Delayed"),
    BOARDING("Boarding"),
    DEPARTED("Departed"),
    IN_AIR("In Air"),
    LANDED("Landed"),
    CANCELLED("Cancelled");

    private final String displayName;

    FlightStatusEnum(String displayName) {
        this.displayName = displayName;
    }

    public String getDisplayName() {
        return displayName;
    }
}
