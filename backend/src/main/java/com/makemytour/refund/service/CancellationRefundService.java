package com.makemytour.refund.service;

import com.makemytour.booking.dto.BookingDtos.PassengerDto;
import com.makemytour.booking.entity.BookingPassenger;
import com.makemytour.booking.entity.BookingPayment;
import com.makemytour.booking.entity.FlightBooking;
import com.makemytour.booking.repository.BookingPaymentRepository;
import com.makemytour.booking.repository.FlightBookingRepository;
import com.makemytour.common.BadRequestException;
import com.makemytour.common.ResourceNotFoundException;
import com.makemytour.flight.Flight;
import com.makemytour.flight.FlightRepository;
import com.makemytour.flightstatus.enums.FlightStatusEnum;
import com.makemytour.refund.dto.RefundDtos.*;
import com.makemytour.refund.entity.CancellationPassenger;
import com.makemytour.refund.entity.CancellationRequest;
import com.makemytour.refund.entity.Refund;
import com.makemytour.refund.entity.RefundAuditLog;
import com.makemytour.refund.enums.CancellationReasonEnum;
import com.makemytour.refund.enums.CancellationScopeEnum;
import com.makemytour.refund.enums.RefundStatusEnum;
import com.makemytour.refund.event.RefundStatusUpdatedEvent;
import com.makemytour.refund.repository.CancellationRequestRepository;
import com.makemytour.refund.repository.RefundAuditLogRepository;
import com.makemytour.refund.repository.RefundRepository;
import com.makemytour.refund.service.RefundPolicyService.PolicyCalculationResult;
import com.makemytour.user.User;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class CancellationRefundService {

    private final FlightBookingRepository bookingRepository;
    private final BookingPaymentRepository paymentRepository;
    private final FlightRepository flightRepository;
    private final CancellationRequestRepository cancellationRepository;
    private final RefundRepository refundRepository;
    private final RefundAuditLogRepository auditLogRepository;
    private final RefundPolicyService policyService;
    private final ApplicationEventPublisher eventPublisher;

    public CancellationRefundService(
        FlightBookingRepository bookingRepository,
        BookingPaymentRepository paymentRepository,
        FlightRepository flightRepository,
        CancellationRequestRepository cancellationRepository,
        RefundRepository refundRepository,
        RefundAuditLogRepository auditLogRepository,
        RefundPolicyService policyService,
        ApplicationEventPublisher eventPublisher
    ) {
        this.bookingRepository = bookingRepository;
        this.paymentRepository = paymentRepository;
        this.flightRepository = flightRepository;
        this.cancellationRepository = cancellationRepository;
        this.refundRepository = refundRepository;
        this.auditLogRepository = auditLogRepository;
        this.policyService = policyService;
        this.eventPublisher = eventPublisher;
    }

    @Transactional
    public CancellationPreviewDto previewCancellation(Long bookingId, User user, CancelPreviewRequest req) {
        FlightBooking booking = bookingRepository.findById(bookingId)
            .orElseThrow(() -> new ResourceNotFoundException("Booking not found: " + bookingId));
        verifyOwner(booking, user);
        ensurePassengerAllocations(booking);

        Flight f = booking.getFlight();
        String ineligibility = checkEligibility(booking);
        List<PassengerDto> paxDtos = booking.getPassengers().stream()
            .map(p -> PassengerDto.builder()
                .id(p.getId())
                .fullName(p.getFullName())
                .age(p.getAge())
                .gender(p.getGender())
                .allocatedFare(p.getAllocatedFare())
                .passengerStatus(p.getPassengerStatus())
                .build())
            .toList();

        if (ineligibility != null) {
            return CancellationPreviewDto.builder()
                .eligible(false)
                .ineligibilityReason(ineligibility)
                .bookingId(booking.getId())
                .bookingReference(booking.getBookingReference())
                .flightNumber(f.getFlightNumber())
                .airline(f.getAirline())
                .origin(f.getOriginCity() + " (" + f.getOriginCode() + ")")
                .destination(f.getDestinationCity() + " (" + f.getDestinationCode() + ")")
                .departureTime(f.getScheduledDeparture())
                .originalPaidAmount(booking.getTotalPayable())
                .passengers(paxDtos)
                .build();
        }

        List<BookingPassenger> selected = resolveTargetPassengers(
            booking, req != null ? req.getPassengerIds() : null
        );
        long activeCount = booking.getPassengers().stream()
            .filter(p -> "ACTIVE".equals(p.getPassengerStatus()))
            .count();
        CancellationScopeEnum scope = (selected.size() == activeCount)
            ? CancellationScopeEnum.FULL
            : CancellationScopeEnum.PARTIAL;

        BigDecimal eligiblePaid = selected.stream()
            .map(BookingPassenger::getAllocatedFare)
            .reduce(BigDecimal.ZERO, BigDecimal::add)
            .setScale(2, RoundingMode.HALF_UP);

        PolicyCalculationResult calc = policyService.calculateRefund(booking, eligiblePaid, LocalDateTime.now());

        return CancellationPreviewDto.builder()
            .eligible(true)
            .bookingId(booking.getId())
            .bookingReference(booking.getBookingReference())
            .flightNumber(f.getFlightNumber())
            .airline(f.getAirline())
            .origin(f.getOriginCity() + " (" + f.getOriginCode() + ")")
            .destination(f.getDestinationCity() + " (" + f.getDestinationCode() + ")")
            .departureTime(f.getScheduledDeparture())
            .cancellationScope(scope)
            .policyVersion(calc.policyVersion())
            .policyName(calc.policyName())
            .originalPaidAmount(booking.getTotalPayable())
            .eligiblePaidAmount(eligiblePaid)
            .refundPercentage(calc.refundPercentage())
            .calculatedRefundAmount(calc.refundAmount())
            .cancellationDeduction(calc.cancellationDeduction())
            .eligibilityExplanation(calc.explanation())
            .passengers(paxDtos)
            .build();
    }

    @Transactional
    public CancellationResponseDto cancelBooking(Long bookingId, User user, CancelBookingRequest req) {
        FlightBooking booking = bookingRepository.findByIdWithLock(bookingId)
            .orElseThrow(() -> new ResourceNotFoundException("Booking not found: " + bookingId));
        verifyOwner(booking, user);
        ensurePassengerAllocations(booking);

        String ineligibility = checkEligibility(booking);
        if (ineligibility != null) {
            throw new BadRequestException(ineligibility);
        }

        String resolvedReason = CancellationReasonEnum.resolveLabel(req.getReason());
        if (resolvedReason == null) {
            throw new BadRequestException("Please select a valid predefined cancellation reason.");
        }

        List<BookingPassenger> selected = resolveTargetPassengers(booking, req.getPassengerIds());
        long activeCount = booking.getPassengers().stream()
            .filter(p -> "ACTIVE".equals(p.getPassengerStatus()))
            .count();

        CancellationScopeEnum scope = (selected.size() == activeCount)
            ? CancellationScopeEnum.FULL
            : CancellationScopeEnum.PARTIAL;

        BigDecimal eligiblePaid = selected.stream()
            .map(BookingPassenger::getAllocatedFare)
            .reduce(BigDecimal.ZERO, BigDecimal::add)
            .setScale(2, RoundingMode.HALF_UP);

        LocalDateTime now = LocalDateTime.now();
        PolicyCalculationResult calc = policyService.calculateRefund(booking, eligiblePaid, now);

        BookingPayment payment = paymentRepository.findTopByBookingIdOrderByPaidAtDesc(booking.getId())
            .filter(p -> "SUCCESS".equals(p.getPaymentStatus()))
            .orElseThrow(() -> new BadRequestException("No successful payment found for this booking."));

        String cancelRef = "CAN-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        CancellationRequest cancelReq = CancellationRequest.builder()
            .cancellationReference(cancelRef)
            .booking(booking)
            .bookingReference(booking.getBookingReference())
            .requestedByUser(user)
            .cancellationReason(resolvedReason)
            .comments(req.getComments() != null ? req.getComments().trim() : null)
            .cancellationScope(scope)
            .status("APPROVED")
            .requestedAt(now)
            .policyVersion(calc.policyVersion())
            .originalPaidAmount(eligiblePaid)
            .refundPercentage(calc.refundPercentage())
            .calculatedRefundAmount(calc.refundAmount())
            .cancellationDeduction(calc.cancellationDeduction())
            .build();

        for (BookingPassenger p : selected) {
            p.setPassengerStatus("CANCELLED");
            cancelReq.getCancelledPassengers().add(CancellationPassenger.builder()
                .cancellationRequest(cancelReq)
                .bookingPassenger(p)
                .allocatedFare(p.getAllocatedFare())
                .build());
        }

        cancelReq = cancellationRepository.save(cancelReq);

        // Update booking status (preserve booking, passengers, and payment records)
        booking.setBookingStatus(scope == CancellationScopeEnum.FULL ? "CANCELLED" : "PARTIALLY_CANCELLED");
        bookingRepository.save(booking);

        // Restore cancelled seats to flight inventory
        Flight lockedFlight = flightRepository.findByIdWithLock(booking.getFlight().getId())
            .orElseThrow(() -> new ResourceNotFoundException("Flight not found."));
        lockedFlight.setAvailableSeats(lockedFlight.getAvailableSeats() + selected.size());
        flightRepository.save(lockedFlight);

        String refundRef = "REF-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        Refund refund = refundRepository.save(Refund.builder()
            .refundReference(refundRef)
            .booking(booking)
            .cancellationRequest(cancelReq)
            .user(user)
            .amount(calc.refundAmount())
            .currency("INR")
            .status(RefundStatusEnum.PENDING)
            .paymentMethod(payment.getPaymentMethod())
            .originalPaymentReference(payment.getPaymentReference())
            .initiatedAt(now)
            .expectedCompletionAt(now.plusDays(6))
            .lastUpdatedAt(now)
            .build());

        logAudit(refund, null, RefundStatusEnum.PENDING.name(), user.getId(), "REFUND_INITIATED",
            "Cancellation " + cancelRef + " created (" + scope + "). Policy v" + calc.policyVersion() + " applied.");

        return toCancellationDto(cancelReq, refund);
    }

    @Transactional(readOnly = true)
    public List<CancellationResponseDto> getBookingCancellations(Long bookingId, User user) {
        FlightBooking booking = bookingRepository.findById(bookingId)
            .orElseThrow(() -> new ResourceNotFoundException("Booking not found: " + bookingId));
        verifyOwner(booking, user);

        List<Refund> refunds = refundRepository.findByBookingIdOrderByInitiatedAtDesc(bookingId);
        Map<Long, Refund> byCancelId = new HashMap<>();
        refunds.forEach(r -> byCancelId.put(r.getCancellationRequest().getId(), r));

        return cancellationRepository.findByBookingIdOrderByRequestedAtDesc(bookingId).stream()
            .map(c -> toCancellationDto(c, byCancelId.get(c.getId())))
            .toList();
    }

    @Transactional(readOnly = true)
    public List<RefundDto> getMyRefunds(User user) {
        return refundRepository.findByUserIdOrderByInitiatedAtDesc(user.getId()).stream()
            .map(this::toRefundDto)
            .toList();
    }

    @Transactional(readOnly = true)
    public RefundDto getRefundForUser(Long refundId, User user) {
        Refund refund = refundRepository.findById(refundId)
            .orElseThrow(() -> new ResourceNotFoundException("Refund not found: " + refundId));
        if (!refund.getUser().getId().equals(user.getId())) {
            throw new AccessDeniedException("You do not have permission to view this refund.");
        }
        return toRefundDto(refund);
    }

    // -------------------- ADMIN OPERATIONS --------------------

    @Transactional(readOnly = true)
    public Page<RefundDto> searchAdminRefunds(
        RefundStatusEnum status, LocalDate fromDate, LocalDate toDate, String query, int page, int size
    ) {
        LocalDateTime fromDt = fromDate != null ? fromDate.atStartOfDay() : null;
        LocalDateTime toDt = toDate != null ? toDate.plusDays(1).atStartOfDay().minusSeconds(1) : null;
        return refundRepository.searchAdminRefunds(
            status, fromDt, toDt, query, PageRequest.of(Math.max(0, page), Math.min(50, Math.max(1, size)))
        ).map(this::toRefundDto);
    }

    @Transactional(readOnly = true)
    public AdminRefundSummaryDto getAdminSummary() {
        List<Refund> all = refundRepository.findAll();
        BigDecimal totalAmount = all.stream()
            .map(Refund::getAmount)
            .reduce(BigDecimal.ZERO, BigDecimal::add)
            .setScale(2, RoundingMode.HALF_UP);

        long pendingCount = all.stream().filter(r -> r.getStatus() == RefundStatusEnum.PENDING).count();
        long processingCount = all.stream().filter(r -> r.getStatus() == RefundStatusEnum.PROCESSING).count();
        long completedCount = all.stream().filter(r -> r.getStatus() == RefundStatusEnum.COMPLETED).count();
        long failedCount = all.stream().filter(r -> r.getStatus() == RefundStatusEnum.FAILED).count();

        return AdminRefundSummaryDto.builder()
            .totalRequests(all.size())
            .pendingCount(pendingCount)
            .processingCount(processingCount)
            .completedCount(completedCount)
            .failedCount(failedCount)
            .totalRefundAmount(totalAmount)
            .build();
    }

    @Transactional(readOnly = true)
    public RefundDto getAdminRefundDetail(Long refundId) {
        Refund refund = refundRepository.findById(refundId)
            .orElseThrow(() -> new ResourceNotFoundException("Refund not found: " + refundId));
        return toRefundDto(refund);
    }

    @Transactional(readOnly = true)
    public List<RefundAuditLogDto> getRefundAuditHistory(Long refundId) {
        if (!refundRepository.existsById(refundId)) {
            throw new ResourceNotFoundException("Refund not found: " + refundId);
        }
        return auditLogRepository.findByRefundIdOrderByCreatedAtAsc(refundId).stream()
            .map(a -> RefundAuditLogDto.builder()
                .id(a.getId())
                .fromStatus(a.getFromStatus())
                .toStatus(a.getToStatus())
                .actorUserId(a.getActorUserId())
                .action(a.getAction())
                .details(a.getDetails())
                .createdAt(a.getCreatedAt())
                .build())
            .toList();
    }

    @Transactional
    public RefundDto processRefund(Long refundId, User admin, AdminProcessRefundRequest req) {
        Refund refund = refundRepository.findById(refundId)
            .orElseThrow(() -> new ResourceNotFoundException("Refund not found: " + refundId));

        if (refund.getStatus() == RefundStatusEnum.COMPLETED) {
            throw new BadRequestException("Refund is already completed.");
        }
        if (refund.getStatus() != RefundStatusEnum.PENDING) {
            throw new BadRequestException("Only PENDING refunds can be processed. Use retry for FAILED refunds.");
        }
        return executeSimulatedRefundTransition(refund, admin, req);
    }

    @Transactional
    public RefundDto retryRefund(Long refundId, User admin, AdminProcessRefundRequest req) {
        Refund refund = refundRepository.findById(refundId)
            .orElseThrow(() -> new ResourceNotFoundException("Refund not found: " + refundId));

        if (refund.getStatus() != RefundStatusEnum.FAILED) {
            throw new BadRequestException("Only FAILED refunds can be retried.");
        }
        return executeSimulatedRefundTransition(refund, admin, req);
    }

    private RefundDto executeSimulatedRefundTransition(Refund refund, User admin, AdminProcessRefundRequest req) {
        LocalDateTime now = LocalDateTime.now();
        String prevStatus = refund.getStatus().name();

        // Step 1: Move to PROCESSING
        refund.setStatus(RefundStatusEnum.PROCESSING);
        refund.setLastUpdatedAt(now);
        refund.setFailureReason(null);
        refundRepository.save(refund);
        logAudit(refund, prevStatus, RefundStatusEnum.PROCESSING.name(), admin.getId(),
            "REFUND_PROCESSING", "Admin initiated simulated refund processing.");

        boolean shouldFail = req != null && req.isSimulateFailure();
        if (shouldFail) {
            String reason = (req.getFailureReason() != null && !req.getFailureReason().isBlank())
                ? req.getFailureReason().trim()
                : "Simulated gateway settlement timeout.";
            refund.setStatus(RefundStatusEnum.FAILED);
            refund.setFailureReason(reason);
            refund.setLastUpdatedAt(now);
            refundRepository.save(refund);
            logAudit(refund, RefundStatusEnum.PROCESSING.name(), RefundStatusEnum.FAILED.name(), admin.getId(),
                "REFUND_FAILED", reason);
            publishRefundUpdate(refund);
            return toRefundDto(refund);
        }

        // Step 2: PROCESSED
        refund.setStatus(RefundStatusEnum.PROCESSED);
        refund.setProcessedAt(now);
        refund.setLastUpdatedAt(now);
        refundRepository.save(refund);
        logAudit(refund, RefundStatusEnum.PROCESSING.name(), RefundStatusEnum.PROCESSED.name(), admin.getId(),
            "REFUND_PROCESSED", "Simulated refund cleared for settlement.");

        // Step 3: COMPLETED
        refund.setStatus(RefundStatusEnum.COMPLETED);
        refund.setCompletedAt(now);
        refund.setLastUpdatedAt(now);
        refundRepository.save(refund);
        logAudit(refund, RefundStatusEnum.PROCESSED.name(), RefundStatusEnum.COMPLETED.name(), admin.getId(),
            "REFUND_COMPLETED", "Simulated refund completed to " + refund.getPaymentMethod() + ".");

        publishRefundUpdate(refund);
        return toRefundDto(refund);
    }

    private void publishRefundUpdate(Refund refund) {
        Long ownerId = refund.getUser() != null ? refund.getUser().getId() : null;
        if (ownerId != null) {
            eventPublisher.publishEvent(new RefundStatusUpdatedEvent(
                ownerId,
                refund.getId(),
                refund.getBooking().getId(),
                refund.getStatus(),
                refund.getLastUpdatedAt()
            ));
        }
    }

    // -------------------- HELPERS --------------------

    private void verifyOwner(FlightBooking booking, User user) {
        if (user == null || booking.getUser() == null || !booking.getUser().getId().equals(user.getId())) {
            throw new AccessDeniedException("Only the booking owner can access or cancel this booking.");
        }
    }

    private String checkEligibility(FlightBooking booking) {
        if ("CANCELLED".equals(booking.getBookingStatus())) {
            return "This booking has already been cancelled.";
        }
        if (!"CONFIRMED".equals(booking.getBookingStatus()) && !"PARTIALLY_CANCELLED".equals(booking.getBookingStatus())) {
            return "Only paid and confirmed bookings are eligible for cancellation.";
        }
        Optional<BookingPayment> payOpt = paymentRepository.findTopByBookingIdOrderByPaidAtDesc(booking.getId());
        if (payOpt.isEmpty() || !"SUCCESS".equals(payOpt.get().getPaymentStatus())) {
            return "This booking does not have a successful payment.";
        }
        FlightStatusEnum fs = booking.getFlight().getCurrentStatus();
        if (fs == FlightStatusEnum.DEPARTED || fs == FlightStatusEnum.IN_AIR || fs == FlightStatusEnum.LANDED) {
            return "Cannot cancel a booking for a departed or completed flight.";
        }
        boolean hasActivePax = booking.getPassengers().stream().anyMatch(p -> "ACTIVE".equals(p.getPassengerStatus()));
        if (!hasActivePax) {
            return "All passengers on this booking have already been cancelled.";
        }
        return null;
    }

    private List<BookingPassenger> resolveTargetPassengers(FlightBooking booking, List<Long> requestedIds) {
        List<BookingPassenger> activePax = booking.getPassengers().stream()
            .filter(p -> "ACTIVE".equals(p.getPassengerStatus()))
            .toList();

        if (requestedIds == null || requestedIds.isEmpty()) {
            return activePax;
        }

        Set<Long> uniqueIds = new LinkedHashSet<>(requestedIds);
        List<BookingPassenger> selected = new ArrayList<>();
        for (Long pid : uniqueIds) {
            BookingPassenger match = booking.getPassengers().stream()
                .filter(p -> p.getId().equals(pid))
                .findFirst()
                .orElseThrow(() -> new BadRequestException("Passenger ID " + pid + " does not belong to this booking."));
            if (!"ACTIVE".equals(match.getPassengerStatus())) {
                throw new BadRequestException("Passenger " + match.getFullName() + " has already been cancelled.");
            }
            selected.add(match);
        }
        return selected;
    }

    private void ensurePassengerAllocations(FlightBooking booking) {
        List<BookingPassenger> pax = booking.getPassengers();
        if (pax.isEmpty()) return;
        BigDecimal sum = pax.stream().map(BookingPassenger::getAllocatedFare).reduce(BigDecimal.ZERO, BigDecimal::add);
        if (sum.compareTo(BigDecimal.ZERO) > 0) return;

        BigDecimal count = BigDecimal.valueOf(pax.size());
        BigDecimal perPax = booking.getTotalPayable().divide(count, 2, RoundingMode.DOWN);
        BigDecimal rem = booking.getTotalPayable().subtract(perPax.multiply(count));
        for (int i = 0; i < pax.size(); i++) {
            pax.get(i).setAllocatedFare(i == 0 ? perPax.add(rem) : perPax);
            if (pax.get(i).getPassengerStatus() == null) {
                pax.get(i).setPassengerStatus("ACTIVE");
            }
        }
    }

    private void logAudit(
        Refund refund, String fromStatus, String toStatus, Long actorUserId, String action, String details
    ) {
        auditLogRepository.save(RefundAuditLog.builder()
            .refund(refund)
            .fromStatus(fromStatus)
            .toStatus(toStatus)
            .actorUserId(actorUserId)
            .action(action)
            .details(details)
            .createdAt(LocalDateTime.now())
            .build());
    }

    private CancellationResponseDto toCancellationDto(CancellationRequest c, Refund r) {
        return CancellationResponseDto.builder()
            .id(c.getId())
            .cancellationReference(c.getCancellationReference())
            .bookingId(c.getBooking().getId())
            .bookingReference(c.getBookingReference())
            .cancellationReason(c.getCancellationReason())
            .comments(c.getComments())
            .cancellationScope(c.getCancellationScope())
            .status(c.getStatus())
            .requestedAt(c.getRequestedAt())
            .policyVersion(c.getPolicyVersion())
            .originalPaidAmount(c.getOriginalPaidAmount())
            .refundPercentage(c.getRefundPercentage())
            .calculatedRefundAmount(c.getCalculatedRefundAmount())
            .cancellationDeduction(c.getCancellationDeduction())
            .refund(r != null ? toRefundDto(r) : null)
            .build();
    }

    private RefundDto toRefundDto(Refund r) {
        FlightBooking b = r.getBooking();
        Flight f = b.getFlight();
        CancellationRequest c = r.getCancellationRequest();
        User u = r.getUser();
        return RefundDto.builder()
            .id(r.getId())
            .refundReference(r.getRefundReference())
            .bookingId(b.getId())
            .bookingReference(b.getBookingReference())
            .flightNumber(f.getFlightNumber())
            .airline(f.getAirline())
            .origin(f.getOriginCity() + " (" + f.getOriginCode() + ")")
            .destination(f.getDestinationCity() + " (" + f.getDestinationCode() + ")")
            .customerEmail(u.getEmail())
            .customerName(u.getName())
            .cancellationReason(c.getCancellationReason())
            .comments(c.getComments())
            .cancellationScope(c.getCancellationScope())
            .cancellationDate(c.getRequestedAt())
            .amount(r.getAmount())
            .currency(r.getCurrency())
            .status(r.getStatus())
            .paymentMethod(r.getPaymentMethod())
            .originalPaymentReference(r.getOriginalPaymentReference())
            .initiatedAt(r.getInitiatedAt())
            .processedAt(r.getProcessedAt())
            .completedAt(r.getCompletedAt())
            .expectedCompletionAt(r.getExpectedCompletionAt())
            .lastUpdatedAt(r.getLastUpdatedAt())
            .failureReason(r.getFailureReason())
            .build();
    }
}
