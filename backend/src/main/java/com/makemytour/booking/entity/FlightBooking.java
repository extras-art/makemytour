package com.makemytour.booking.entity;

import com.makemytour.flight.Flight;
import com.makemytour.pricing.entity.PriceFreeze;
import com.makemytour.user.User;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "flight_bookings")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FlightBooking {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "booking_reference", nullable = false, unique = true, length = 40)
    private String bookingReference;

    @Column(name = "invoice_number", nullable = false, unique = true, length = 40)
    private String invoiceNumber;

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

    @Column(name = "passenger_count", nullable = false)
    private int passengerCount;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "price_freeze_id")
    private PriceFreeze priceFreeze;

    @Column(name = "coupon_code", length = 40)
    private String couponCode;

    @Column(name = "base_fare_total", nullable = false, precision = 10, scale = 2)
    private BigDecimal baseFareTotal;

    @Column(name = "dynamic_adjustment_total", nullable = false, precision = 10, scale = 2)
    private BigDecimal dynamicAdjustmentTotal;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal subtotal;

    @Column(name = "discount_amount", nullable = false, precision = 10, scale = 2)
    @Builder.Default
    private BigDecimal discountAmount = BigDecimal.ZERO;

    @Column(name = "passenger_service_fee", nullable = false, precision = 10, scale = 2)
    private BigDecimal passengerServiceFee;

    @Column(name = "convenience_fee", nullable = false, precision = 10, scale = 2)
    private BigDecimal convenienceFee;

    @Column(name = "gst_amount", nullable = false, precision = 10, scale = 2)
    private BigDecimal gstAmount;

    @Column(name = "seat_charges_total", nullable = false, precision = 10, scale = 2)
    @Builder.Default
    private BigDecimal seatChargesTotal = BigDecimal.ZERO;

    @Column(name = "total_payable", nullable = false, precision = 10, scale = 2)
    private BigDecimal totalPayable;

    @Column(name = "contact_email", nullable = false, length = 160)
    private String contactEmail;

    @Column(name = "contact_phone", nullable = false, length = 30)
    private String contactPhone;

    @Column(name = "booking_status", nullable = false, length = 32)
    private String bookingStatus; // PENDING_PAYMENT, CONFIRMED, FAILED, CANCELLED

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    @OneToMany(mappedBy = "booking", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<BookingPassenger> passengers = new ArrayList<>();

    @PrePersist
    void prePersist() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
    }
}
