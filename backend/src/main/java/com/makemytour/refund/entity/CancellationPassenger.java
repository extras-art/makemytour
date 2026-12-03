package com.makemytour.refund.entity;

import com.makemytour.booking.entity.BookingPassenger;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Entity
@Table(name = "cancellation_passengers")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CancellationPassenger {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "cancellation_request_id", nullable = false)
    private CancellationRequest cancellationRequest;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "booking_passenger_id", nullable = false, unique = true)
    private BookingPassenger bookingPassenger;

    @Column(name = "allocated_fare", nullable = false, precision = 10, scale = 2)
    private BigDecimal allocatedFare;
}
