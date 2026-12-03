package com.makemytour.pricing.event;

import java.time.LocalDateTime;

public record PricingUpdatedEvent(
    String reason,
    LocalDateTime updatedAt
) {}
