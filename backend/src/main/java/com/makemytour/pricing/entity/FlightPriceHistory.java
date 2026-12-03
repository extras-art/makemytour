package com.makemytour.pricing.entity;

import com.makemytour.flight.Flight;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "flight_price_history")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FlightPriceHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "flight_id", nullable = false)
    private Flight flight;

    @Column(name = "cabin_class", nullable = false, length = 32)
    @Builder.Default
    private String cabinClass = "ECONOMY";

    @Column(name = "base_fare", nullable = false, precision = 10, scale = 2)
    private BigDecimal baseFare;

    @Column(name = "calculated_fare", nullable = false, precision = 10, scale = 2)
    private BigDecimal calculatedFare;

    @Column(name = "demand_multiplier", nullable = false, precision = 5, scale = 2)
    private BigDecimal demandMultiplier;

    @Column(name = "seasonal_multiplier", nullable = false, precision = 5, scale = 2)
    private BigDecimal seasonalMultiplier;

    @Column(name = "availability_multiplier", nullable = false, precision = 5, scale = 2)
    private BigDecimal availabilityMultiplier;

    @Column(nullable = false, length = 255)
    private String reason;

    @Column(name = "recorded_at", nullable = false)
    private LocalDateTime recordedAt;
}
