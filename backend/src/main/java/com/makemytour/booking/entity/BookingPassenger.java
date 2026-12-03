package com.makemytour.booking.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Entity
@Table(name = "booking_passengers")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BookingPassenger {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "booking_id", nullable = false)
    private FlightBooking booking;

    @Column(name = "full_name", nullable = false, length = 120)
    private String fullName;

    @Column(nullable = false)
    private int age;

    @Column(nullable = false, length = 20)
    private String gender;

    @Column(name = "allocated_fare", nullable = false, precision = 10, scale = 2)
    @Builder.Default
    private BigDecimal allocatedFare = BigDecimal.ZERO;

    @Column(name = "passenger_status", nullable = false, length = 24)
    @Builder.Default
    private String passengerStatus = "ACTIVE";
}
