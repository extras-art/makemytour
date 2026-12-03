package com.makemytour.flight;

import com.makemytour.flightstatus.enums.FlightStatusEnum;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "flights")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Flight {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "flight_number", nullable = false, unique = true, length = 20)
    private String flightNumber;

    @Column(nullable = false, length = 100)
    private String airline;

    @Column(name = "origin_city", nullable = false, length = 100)
    private String originCity;

    @Column(name = "origin_code", nullable = false, length = 10)
    private String originCode;

    @Column(name = "destination_city", nullable = false, length = 100)
    private String destinationCity;

    @Column(name = "destination_code", nullable = false, length = 10)
    private String destinationCode;

    @Column(name = "scheduled_departure", nullable = false)
    private LocalDateTime scheduledDeparture;

    @Column(name = "revised_departure")
    private LocalDateTime revisedDeparture;

    @Column(name = "scheduled_arrival", nullable = false)
    private LocalDateTime scheduledArrival;

    @Column(name = "estimated_arrival")
    private LocalDateTime estimatedArrival;

    @Column(name = "actual_arrival")
    private LocalDateTime actualArrival;

    @Enumerated(EnumType.STRING)
    @Column(name = "current_status", nullable = false, length = 32)
    private FlightStatusEnum currentStatus;

    @Column(name = "status_display", nullable = false, length = 120)
    private String statusDisplay;

    @Column(name = "delay_minutes", nullable = false)
    @Builder.Default
    private int delayMinutes = 0;

    @Column(name = "delay_reason", length = 255)
    private String delayReason;

    @Column(name = "cancellation_reason", length = 255)
    private String cancellationReason;

    @Column(length = 20)
    private String terminal;

    @Column(length = 20)
    private String gate;

    @Column(name = "baggage_belt", length = 30)
    private String baggageBelt;

    @Column(name = "progress_percentage", nullable = false)
    @Builder.Default
    private int progressPercentage = 0;

    @Column(name = "event_version", nullable = false)
    @Builder.Default
    private long eventVersion = 1L;

    @Column(name = "last_updated_at", nullable = false)
    private LocalDateTime lastUpdatedAt;

    @Column(name = "base_price", nullable = false, precision = 10, scale = 2)
    @Builder.Default
    private BigDecimal basePrice = new BigDecimal("4500.00");

    @Column(name = "available_seats", nullable = false)
    @Builder.Default
    private int availableSeats = 30;

    @Column(name = "cabin_classes", nullable = false, length = 120)
    @Builder.Default
    private String cabinClasses = "ECONOMY,PREMIUM_ECONOMY,BUSINESS";

    @Column(name = "duration_minutes", nullable = false)
    @Builder.Default
    private int durationMinutes = 120;

    @Column(name = "search_count", nullable = false)
    @Builder.Default
    private int searchCount = 0;
}
