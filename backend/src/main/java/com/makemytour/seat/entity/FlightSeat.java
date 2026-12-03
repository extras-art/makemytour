package com.makemytour.seat.entity;

import com.makemytour.flight.Flight;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "flight_seats", uniqueConstraints = {
    @UniqueConstraint(name = "uq_flight_seat_number", columnNames = {"flight_id", "seat_number"})
})
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FlightSeat {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "flight_id", nullable = false)
    private Flight flight;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "layout_id", nullable = false)
    private AircraftLayout layout;

    @Column(name = "seat_number", nullable = false, length = 10)
    private String seatNumber;

    @Column(name = "seat_row", nullable = false)
    private int rowNumber;

    @Column(name = "seat_letter", nullable = false, length = 4)
    private String seatLetter;

    @Column(name = "cabin_class", nullable = false, length = 32)
    private String cabinClass;

    @Column(name = "seat_category", nullable = false, length = 40)
    private String seatCategory;

    @Column(name = "position_type", nullable = false, length = 16)
    private String positionType; // WINDOW, MIDDLE, AISLE

    @Column(nullable = false, precision = 10, scale = 2)
    @Builder.Default
    private BigDecimal price = BigDecimal.ZERO;

    @Column(name = "exit_row", nullable = false)
    @Builder.Default
    private boolean exitRow = false;

    @Column(name = "non_reclining", nullable = false)
    @Builder.Default
    private boolean nonReclining = false;

    @Column(nullable = false, length = 20)
    @Builder.Default
    private String status = "AVAILABLE"; // AVAILABLE, OCCUPIED, BLOCKED

    @Column(name = "held_by_session", length = 100)
    private String heldBySession;

    @Column(name = "hold_expires_at")
    private LocalDateTime holdExpiresAt;
}
