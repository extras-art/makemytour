package com.makemytour.flightstatus.entity;

import com.makemytour.flight.Flight;
import com.makemytour.flightstatus.enums.FlightStatusEnum;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "flight_status_history")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FlightStatusHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "flight_id", nullable = false)
    private Flight flight;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 32)
    private FlightStatusEnum status;

    @Column(name = "status_display", nullable = false, length = 120)
    private String statusDisplay;

    @Column(name = "delay_minutes", nullable = false)
    private int delayMinutes;

    @Column(length = 255)
    private String reason;

    @Column(name = "estimated_arrival")
    private LocalDateTime estimatedArrival;

    @Column(name = "recorded_at", nullable = false)
    private LocalDateTime recordedAt;
}
