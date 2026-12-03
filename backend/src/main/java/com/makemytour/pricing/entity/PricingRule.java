package com.makemytour.pricing.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "pricing_rules")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PricingRule {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "rule_key", nullable = false, unique = true, length = 40)
    @Builder.Default
    private String ruleKey = "DEFAULT";

    @Column(name = "holiday_multiplier", nullable = false, precision = 5, scale = 2)
    @Builder.Default
    private BigDecimal holidayMultiplier = new BigDecimal("1.20");

    @Column(name = "peak_demand_multiplier", nullable = false, precision = 5, scale = 2)
    @Builder.Default
    private BigDecimal peakDemandMultiplier = new BigDecimal("1.10");

    @Column(name = "low_seat_multiplier", nullable = false, precision = 5, scale = 2)
    @Builder.Default
    private BigDecimal lowSeatMultiplier = new BigDecimal("1.05");

    @Column(name = "low_seat_threshold", nullable = false)
    @Builder.Default
    private int lowSeatThreshold = 10;

    @Column(name = "min_multiplier", nullable = false, precision = 5, scale = 2)
    @Builder.Default
    private BigDecimal minMultiplier = new BigDecimal("0.85");

    @Column(name = "max_multiplier", nullable = false, precision = 5, scale = 2)
    @Builder.Default
    private BigDecimal maxMultiplier = new BigDecimal("1.60");

    @Column(name = "force_holiday_mode", nullable = false)
    @Builder.Default
    private boolean forceHolidayMode = false;

    @Column(name = "force_high_demand_mode", nullable = false)
    @Builder.Default
    private boolean forceHighDemandMode = false;

    @Column(name = "passenger_service_fee", nullable = false, precision = 10, scale = 2)
    @Builder.Default
    private BigDecimal passengerServiceFee = new BigDecimal("300.00");

    @Column(name = "convenience_fee", nullable = false, precision = 10, scale = 2)
    @Builder.Default
    private BigDecimal convenienceFee = new BigDecimal("149.00");

    @Column(name = "gst_rate_percent", nullable = false, precision = 5, scale = 2)
    @Builder.Default
    private BigDecimal gstRatePercent = new BigDecimal("5.00");

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    @PreUpdate
    void touch() {
        updatedAt = LocalDateTime.now();
    }
}
