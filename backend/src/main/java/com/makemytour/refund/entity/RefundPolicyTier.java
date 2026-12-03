package com.makemytour.refund.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Entity
@Table(name = "refund_policy_tiers")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RefundPolicyTier {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "policy_id", nullable = false)
    private RefundPolicy policy;

    @Column(name = "min_booking_age_hours", nullable = false)
    private int minBookingAgeHours;

    @Column(name = "max_booking_age_hours")
    private Integer maxBookingAgeHours;

    @Column(name = "refund_percentage", nullable = false, precision = 5, scale = 2)
    private BigDecimal refundPercentage;

    @Column(name = "fixed_deduction", nullable = false, precision = 10, scale = 2)
    @Builder.Default
    private BigDecimal fixedDeduction = BigDecimal.ZERO;
}
