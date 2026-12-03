package com.makemytour.refund.entity;

import com.makemytour.booking.entity.FlightBooking;
import com.makemytour.refund.enums.CancellationScopeEnum;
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
@Table(name = "cancellation_requests")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CancellationRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "cancellation_reference", nullable = false, unique = true, length = 40)
    private String cancellationReference;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "booking_id", nullable = false)
    private FlightBooking booking;

    @Column(name = "booking_reference", nullable = false, length = 40)
    private String bookingReference;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "requested_by_user_id", nullable = false)
    private User requestedByUser;

    @Column(name = "cancellation_reason", nullable = false, length = 120)
    private String cancellationReason;

    @Column(length = 500)
    private String comments;

    @Enumerated(EnumType.STRING)
    @Column(name = "cancellation_scope", nullable = false, length = 20)
    private CancellationScopeEnum cancellationScope;

    @Column(nullable = false, length = 24)
    private String status; // APPROVED, PENDING_REVIEW, REJECTED

    @Column(name = "requested_at", nullable = false)
    private LocalDateTime requestedAt;

    @Column(name = "policy_version", nullable = false)
    private int policyVersion;

    @Column(name = "original_paid_amount", nullable = false, precision = 10, scale = 2)
    private BigDecimal originalPaidAmount;

    @Column(name = "refund_percentage", nullable = false, precision = 5, scale = 2)
    private BigDecimal refundPercentage;

    @Column(name = "calculated_refund_amount", nullable = false, precision = 10, scale = 2)
    private BigDecimal calculatedRefundAmount;

    @Column(name = "cancellation_deduction", nullable = false, precision = 10, scale = 2)
    private BigDecimal cancellationDeduction;

    @OneToMany(mappedBy = "cancellationRequest", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<CancellationPassenger> cancelledPassengers = new ArrayList<>();
}
