package com.makemytour.refund.event;

import com.makemytour.refund.enums.RefundStatusEnum;

import java.time.LocalDateTime;

public record RefundStatusUpdatedEvent(
    Long userId,
    Long refundId,
    Long bookingId,
    RefundStatusEnum status,
    LocalDateTime updatedAt
) {}
