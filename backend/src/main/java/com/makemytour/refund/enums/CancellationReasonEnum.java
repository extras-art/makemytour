package com.makemytour.refund.enums;

import java.util.Arrays;

public enum CancellationReasonEnum {
    CHANGE_IN_TRAVEL_PLANS("Change in travel plans"),
    FLIGHT_SCHEDULE_NOT_SUITABLE("Flight schedule no longer suitable"),
    INCORRECT_DATE_OR_DESTINATION("Booked incorrect date or destination"),
    FOUND_BETTER_ALTERNATIVE("Found a better alternative"),
    PERSONAL_OR_FAMILY_EMERGENCY("Personal or family emergency"),
    MEDICAL_REASONS("Medical reasons"),
    DUPLICATE_BOOKING("Duplicate booking"),
    OTHER("Other");

    private final String label;

    CancellationReasonEnum(String label) {
        this.label = label;
    }

    public String getLabel() {
        return label;
    }

    public static String resolveLabel(String raw) {
        if (raw == null || raw.isBlank()) return null;
        String trimmed = raw.trim();
        return Arrays.stream(values())
            .filter(e -> e.name().equalsIgnoreCase(trimmed) || e.label.equalsIgnoreCase(trimmed))
            .map(CancellationReasonEnum::getLabel)
            .findFirst()
            .orElse(null);
    }
}
