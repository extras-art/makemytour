package com.makemytour.pricing.entity;

import com.makemytour.flight.Flight;
import com.makemytour.user.User;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "price_freezes")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PriceFreeze {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "lock_code", nullable = false, unique = true, length = 64)
    private String lockCode;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "flight_id", nullable = false)
    private Flight flight;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;

    @Column(name = "guest_session_id", length = 100)
    private String guestSessionId;

    @Column(name = "cabin_class", nullable = false, length = 32)
    private String cabinClass;

    @Column(name = "locked_unit_fare", nullable = false, precision = 10, scale = 2)
    private BigDecimal lockedUnitFare;

    @Column(name = "original_unit_fare", nullable = false, precision = 10, scale = 2)
    private BigDecimal originalUnitFare;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    @Column(name = "expires_at", nullable = false)
    private LocalDateTime expiresAt;

    @Column(nullable = false)
    @Builder.Default
    private boolean active = true;
}
