package com.makemytour.booking.service;

import com.makemytour.booking.dto.BookingDtos.*;
import com.makemytour.booking.entity.*;
import com.makemytour.booking.repository.*;
import com.makemytour.common.BadRequestException;
import com.makemytour.common.ResourceNotFoundException;
import com.makemytour.flight.Flight;
import com.makemytour.flight.FlightRepository;
import com.makemytour.pricing.dto.PricingDtos.PriceBreakdownDto;
import com.makemytour.pricing.entity.PriceFreeze;
import com.makemytour.pricing.entity.PricingRule;
import com.makemytour.pricing.repository.PriceFreezeRepository;
import com.makemytour.pricing.service.DynamicPricingService;
import com.makemytour.pricing.service.PriceFreezeService;
import com.makemytour.seat.entity.FlightSeat;
import com.makemytour.seat.service.SeatService;
import com.makemytour.user.User;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class BookingService {

    private final FlightRepository flightRepository;
    private final FlightBookingRepository bookingRepository;
    private final BookingPaymentRepository paymentRepository;
    private final CouponRepository couponRepository;
    private final DynamicPricingService pricingService;
    private final PriceFreezeService priceFreezeService;
    private final PriceFreezeRepository priceFreezeRepository;
    private final SeatService seatService;

    public BookingService(
        FlightRepository flightRepository,
        FlightBookingRepository bookingRepository,
        BookingPaymentRepository paymentRepository,
        CouponRepository couponRepository,
        DynamicPricingService pricingService,
        PriceFreezeService priceFreezeService,
        PriceFreezeRepository priceFreezeRepository,
        SeatService seatService
    ) {
        this.flightRepository = flightRepository;
        this.bookingRepository = bookingRepository;
        this.paymentRepository = paymentRepository;
        this.couponRepository = couponRepository;
        this.pricingService = pricingService;
        this.priceFreezeService = priceFreezeService;
        this.priceFreezeRepository = priceFreezeRepository;
        this.seatService = seatService;
    }

    public List<CouponDto> listActiveCoupons() {
        return couponRepository.findByActiveTrueOrderByCodeAsc().stream()
            .map(c -> CouponDto.builder()
                .code(c.getCode())
                .description(c.getDescription())
                .discountType(c.getDiscountType())
                .discountValue(c.getDiscountValue())
                .minOrderAmount(c.getMinOrderAmount())
                .maxDiscount(c.getMaxDiscount())
                .build())
            .toList();
    }

    public FareSummaryDto previewFare(BookingPreviewRequest req, User user, String guestSessionId) {
        Flight flight = flightRepository.findById(req.getFlightId())
            .orElseThrow(() -> new ResourceNotFoundException("Flight not found: " + req.getFlightId()));

        if (flight.getAvailableSeats() < req.getPassengerCount()) {
            throw new BadRequestException("Insufficient seats available on flight " + flight.getFlightNumber() + ".");
        }

        String normCabin = pricingService.normalizeCabin(req.getCabinClass());
        PriceFreeze freeze = null;
        if (req.getLockCode() != null && !req.getLockCode().isBlank()) {
            freeze = priceFreezeService.validateUsableFreeze(
                req.getLockCode(), flight.getId(), normCabin, user, guestSessionId
            );
        }

        BigDecimal seatCharges = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        if (req.getSeatIds() != null && !req.getSeatIds().isEmpty()) {
            var seatVal = seatService.validateSelection(flight.getId(), req.getSeatIds(), guestSessionId);
            if (!seatVal.isValid()) {
                throw new BadRequestException(seatVal.getMessage());
            }
            seatCharges = seatVal.getTotalSeatCharges();
        }

        return computeFareSummary(flight, normCabin, req.getPassengerCount(), freeze, req.getCouponCode(), seatCharges);
    }

    @Transactional
    public BookingResponseDto createBooking(CreateBookingRequest req, User user, String guestSessionId) {
        if (user == null && (guestSessionId == null || guestSessionId.isBlank())) {
            throw new BadRequestException("Authentication or guest session is required.");
        }

        Flight flight = flightRepository.findById(req.getFlightId())
            .orElseThrow(() -> new ResourceNotFoundException("Flight not found: " + req.getFlightId()));

        int paxCount = req.getPassengers().size();
        if (flight.getAvailableSeats() < paxCount) {
            throw new BadRequestException("Not enough seats available on flight " + flight.getFlightNumber() + ".");
        }

        String normCabin = pricingService.normalizeCabin(req.getCabinClass());
        PriceFreeze freeze = null;
        if (req.getLockCode() != null && !req.getLockCode().isBlank()) {
            freeze = priceFreezeService.validateUsableFreeze(
                req.getLockCode(), flight.getId(), normCabin, user, guestSessionId
            );
        }

        List<Long> requestedSeatIds = req.getPassengers().stream()
            .map(PassengerInput::getSeatId)
            .filter(java.util.Objects::nonNull)
            .toList();
        var lockedSeats = seatService.lockSeatsForBooking(flight.getId(), requestedSeatIds, guestSessionId);
        BigDecimal seatChargesTotal = lockedSeats.values().stream()
            .map(FlightSeat::getPrice)
            .reduce(BigDecimal.ZERO, BigDecimal::add)
            .setScale(2, RoundingMode.HALF_UP);

        FareSummaryDto summary = computeFareSummary(flight, normCabin, paxCount, freeze, req.getCouponCode(), seatChargesTotal);

        String bookingRef = "MMT-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        String invoiceNo = "INV-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();

        FlightBooking booking = FlightBooking.builder()
            .bookingReference(bookingRef)
            .invoiceNumber(invoiceNo)
            .flight(flight)
            .user(user)
            .guestSessionId(user == null ? guestSessionId : null)
            .cabinClass(normCabin)
            .passengerCount(paxCount)
            .priceFreeze(freeze)
            .couponCode(summary.getCouponCode())
            .baseFareTotal(summary.getBaseFareTotal())
            .dynamicAdjustmentTotal(summary.getDynamicAdjustmentTotal())
            .subtotal(summary.getSubtotal())
            .discountAmount(summary.getDiscountAmount())
            .passengerServiceFee(summary.getPassengerServiceFee())
            .convenienceFee(summary.getConvenienceFee())
            .gstAmount(summary.getGstAmount())
            .seatChargesTotal(summary.getSeatChargesTotal())
            .totalPayable(summary.getTotalPayable())
            .contactEmail(req.getContactEmail().trim())
            .contactPhone(req.getContactPhone().trim())
            .bookingStatus("PENDING_PAYMENT")
            .createdAt(LocalDateTime.now())
            .build();

        BigDecimal paxBig = BigDecimal.valueOf(paxCount);
        BigDecimal perPax = summary.getTotalPayable().divide(paxBig, 2, RoundingMode.DOWN);
        BigDecimal remainder = summary.getTotalPayable().subtract(perPax.multiply(paxBig));

        for (int i = 0; i < req.getPassengers().size(); i++) {
            PassengerInput p = req.getPassengers().get(i);
            BigDecimal allocated = (i == 0) ? perPax.add(remainder) : perPax;
            FlightSeat assignedSeat = p.getSeatId() != null ? lockedSeats.get(p.getSeatId()) : null;
            booking.getPassengers().add(BookingPassenger.builder()
                .booking(booking)
                .fullName(p.getFullName().trim())
                .age(p.getAge())
                .gender(p.getGender().trim().toUpperCase())
                .allocatedFare(allocated)
                .passengerStatus("ACTIVE")
                .seatId(assignedSeat != null ? assignedSeat.getId() : null)
                .seatNumber(assignedSeat != null ? assignedSeat.getSeatNumber() : null)
                .seatCategory(assignedSeat != null ? assignedSeat.getSeatCategory() : null)
                .seatCharge(assignedSeat != null ? assignedSeat.getPrice() : BigDecimal.ZERO)
                .build());
        }

        booking = bookingRepository.save(booking);
        return toResponseDto(booking, null);
    }

    @Transactional
    public BookingResponseDto simulatePayment(
        Long bookingId, SimulatePaymentRequest req, User user, String guestSessionId
    ) {
        FlightBooking booking = bookingRepository.findById(bookingId)
            .orElseThrow(() -> new ResourceNotFoundException("Booking not found: " + bookingId));
        verifyOwnership(booking, user, guestSessionId);

        if ("CONFIRMED".equals(booking.getBookingStatus())) {
            BookingPayment existingPay = paymentRepository.findTopByBookingIdOrderByPaidAtDesc(booking.getId()).orElse(null);
            return toResponseDto(booking, existingPay);
        }

        String method = req.getPaymentMethod().trim().toUpperCase();
        if (!List.of("UPI", "CARD", "NET_BANKING").contains(method)) {
            throw new BadRequestException("Unsupported payment method: " + method);
        }

        String outcome = req.getOutcome().trim().toUpperCase();
        String payRef = "PAY-" + UUID.randomUUID().toString().substring(0, 10).toUpperCase();

        List<Long> assignedSeatIds = booking.getPassengers().stream()
            .map(BookingPassenger::getSeatId)
            .filter(java.util.Objects::nonNull)
            .toList();

        if (!"SUCCESS".equals(outcome)) {
            seatService.releaseSeatsOnPaymentFailure(booking.getFlight().getId(), assignedSeatIds, guestSessionId);
            String failStatus = "CANCELLED".equals(outcome) ? "CANCELLED" : "FAILED";
            booking.setBookingStatus(failStatus);
            bookingRepository.save(booking);
            BookingPayment failedPay = paymentRepository.save(BookingPayment.builder()
                .booking(booking)
                .paymentMethod(method)
                .paymentReference(payRef)
                .amount(booking.getTotalPayable())
                .paymentStatus(failStatus)
                .paidAt(LocalDateTime.now())
                .build());
            return toResponseDto(booking, failedPay);
        }

        // Revalidate active price freeze if one was attached
        if (booking.getPriceFreeze() != null) {
            priceFreezeService.validateUsableFreeze(
                booking.getPriceFreeze().getLockCode(),
                booking.getFlight().getId(),
                booking.getCabinClass(),
                user,
                guestSessionId
            );
        }

        // Transactional pessimistic lock to prevent overselling
        Flight lockedFlight = flightRepository.findByIdWithLock(booking.getFlight().getId())
            .orElseThrow(() -> new ResourceNotFoundException("Flight not found."));

        if (lockedFlight.getAvailableSeats() < booking.getPassengerCount()) {
            throw new BadRequestException("Insufficient seats remaining to confirm this booking.");
        }

        lockedFlight.setAvailableSeats(lockedFlight.getAvailableSeats() - booking.getPassengerCount());
        lockedFlight.setSearchCount(lockedFlight.getSearchCount() + booking.getPassengerCount());
        flightRepository.save(lockedFlight);

        seatService.confirmSeatsOnPaymentSuccess(booking.getFlight().getId(), assignedSeatIds, guestSessionId);

        if (booking.getPriceFreeze() != null) {
            PriceFreeze pf = booking.getPriceFreeze();
            pf.setActive(false);
            priceFreezeRepository.save(pf);
        }

        booking.setBookingStatus("CONFIRMED");
        bookingRepository.save(booking);

        BookingPayment successPay = paymentRepository.save(BookingPayment.builder()
            .booking(booking)
            .paymentMethod(method)
            .paymentReference(payRef)
            .amount(booking.getTotalPayable())
            .paymentStatus("SUCCESS")
            .paidAt(LocalDateTime.now())
            .build());

        return toResponseDto(booking, successPay);
    }

    @Transactional(readOnly = true)
    public List<BookingResponseDto> getMyBookings(User user) {
        return bookingRepository.findByUserIdOrderByCreatedAtDesc(user.getId()).stream()
            .map(b -> {
                BookingPayment pay = paymentRepository.findTopByBookingIdOrderByPaidAtDesc(b.getId()).orElse(null);
                return toResponseDto(b, pay);
            })
            .toList();
    }

    @Transactional(readOnly = true)
    public BookingResponseDto getBooking(Long bookingId, User user, String guestSessionId) {
        FlightBooking booking = bookingRepository.findById(bookingId)
            .orElseThrow(() -> new ResourceNotFoundException("Booking not found: " + bookingId));
        verifyOwnership(booking, user, guestSessionId);
        BookingPayment pay = paymentRepository.findTopByBookingIdOrderByPaidAtDesc(booking.getId()).orElse(null);
        return toResponseDto(booking, pay);
    }

    @Transactional(readOnly = true)
    public InvoiceDto getInvoice(Long bookingId, User user, String guestSessionId) {
        FlightBooking booking = bookingRepository.findById(bookingId)
            .orElseThrow(() -> new ResourceNotFoundException("Booking not found: " + bookingId));
        verifyOwnership(booking, user, guestSessionId);
        if (!"CONFIRMED".equals(booking.getBookingStatus())) {
            throw new BadRequestException("Invoice is only available for confirmed bookings.");
        }
        BookingPayment pay = paymentRepository.findTopByBookingIdOrderByPaidAtDesc(booking.getId()).orElse(null);
        Flight f = booking.getFlight();

        return InvoiceDto.builder()
            .invoiceNumber(booking.getInvoiceNumber())
            .bookingReference(booking.getBookingReference())
            .invoiceDate(pay != null ? pay.getPaidAt() : booking.getCreatedAt())
            .flightNumber(f.getFlightNumber())
            .airline(f.getAirline())
            .origin(f.getOriginCity() + " (" + f.getOriginCode() + ")")
            .destination(f.getDestinationCity() + " (" + f.getDestinationCode() + ")")
            .departureTime(f.getScheduledDeparture())
            .arrivalTime(f.getScheduledArrival())
            .cabinClass(booking.getCabinClass())
            .passengers(booking.getPassengers().stream()
                .map(p -> PassengerDto.builder()
                    .id(p.getId())
                    .fullName(p.getFullName())
                    .age(p.getAge())
                    .gender(p.getGender())
                    .allocatedFare(p.getAllocatedFare())
                    .passengerStatus(p.getPassengerStatus())
                    .seatId(p.getSeatId())
                    .seatNumber(p.getSeatNumber())
                    .seatCategory(p.getSeatCategory())
                    .seatCharge(p.getSeatCharge())
                    .build())
                .toList())
            .contactEmail(booking.getContactEmail())
            .contactPhone(booking.getContactPhone())
            .baseFare(booking.getBaseFareTotal())
            .dynamicAdjustment(booking.getDynamicAdjustmentTotal())
            .subtotal(booking.getSubtotal())
            .couponCode(booking.getCouponCode())
            .discountAmount(booking.getDiscountAmount())
            .passengerServiceFee(booking.getPassengerServiceFee())
            .convenienceFee(booking.getConvenienceFee())
            .taxes(booking.getGstAmount())
            .seatChargesTotal(booking.getSeatChargesTotal())
            .totalPaid(booking.getTotalPayable())
            .paymentMethod(pay != null ? pay.getPaymentMethod() : "SIMULATED")
            .paymentStatus(pay != null ? pay.getPaymentStatus() : "SUCCESS")
            .paymentReference(pay != null ? pay.getPaymentReference() : "")
            .build();
    }

    private FareSummaryDto computeFareSummary(
        Flight flight, String cabinClass, int paxCount, PriceFreeze freeze, String rawCouponCode, BigDecimal seatChargesTotal
    ) {
        PricingRule rule = pricingService.getActiveRule();
        PriceBreakdownDto breakdown = pricingService.calculateBreakdown(flight, cabinClass);

        BigDecimal baseUnit = breakdown.getBaseFare();
        BigDecimal effectiveUnit = freeze != null ? freeze.getLockedUnitFare() : breakdown.getCurrentFare();
        BigDecimal paxBig = BigDecimal.valueOf(paxCount);

        BigDecimal baseFareTotal = baseUnit.multiply(paxBig).setScale(2, RoundingMode.HALF_UP);
        BigDecimal subtotal = effectiveUnit.multiply(paxBig).setScale(2, RoundingMode.HALF_UP);
        BigDecimal dynamicAdjTotal = subtotal.subtract(baseFareTotal).setScale(2, RoundingMode.HALF_UP);

        // Coupon evaluation
        String appliedCoupon = null;
        BigDecimal discount = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        if (rawCouponCode != null && !rawCouponCode.isBlank()) {
            Coupon coupon = couponRepository.findByCodeIgnoreCaseAndActiveTrue(rawCouponCode.trim())
                .orElseThrow(() -> new BadRequestException("Invalid or expired coupon code: " + rawCouponCode.trim().toUpperCase()));
            if (subtotal.compareTo(coupon.getMinOrderAmount()) < 0) {
                throw new BadRequestException("Coupon " + coupon.getCode() + " requires a minimum airfare of ₹" + coupon.getMinOrderAmount());
            }
            if ("PERCENT".equalsIgnoreCase(coupon.getDiscountType())) {
                discount = subtotal.multiply(coupon.getDiscountValue())
                    .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
                if (coupon.getMaxDiscount() != null && discount.compareTo(coupon.getMaxDiscount()) > 0) {
                    discount = coupon.getMaxDiscount().setScale(2, RoundingMode.HALF_UP);
                }
            } else {
                discount = coupon.getDiscountValue().min(subtotal).setScale(2, RoundingMode.HALF_UP);
            }
            appliedCoupon = coupon.getCode();
        }

        BigDecimal psf = rule.getPassengerServiceFee().multiply(paxBig).setScale(2, RoundingMode.HALF_UP);
        BigDecimal convFee = rule.getConvenienceFee().setScale(2, RoundingMode.HALF_UP);

        // GST applies to (discounted airfare subtotal + convenience fee) — not to government passenger service fee
        BigDecimal taxableAmount = subtotal.subtract(discount).add(convFee).max(BigDecimal.ZERO);
        BigDecimal gstAmount = taxableAmount.multiply(rule.getGstRatePercent())
            .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);

        BigDecimal safeSeatCharges = seatChargesTotal != null ? seatChargesTotal.setScale(2, RoundingMode.HALF_UP) : BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        BigDecimal totalPayable = subtotal.subtract(discount)
            .add(psf)
            .add(convFee)
            .add(gstAmount)
            .add(safeSeatCharges)
            .setScale(2, RoundingMode.HALF_UP);

        return FareSummaryDto.builder()
            .flightId(flight.getId())
            .flightNumber(flight.getFlightNumber())
            .airline(flight.getAirline())
            .originCity(flight.getOriginCity())
            .originCode(flight.getOriginCode())
            .destinationCity(flight.getDestinationCity())
            .destinationCode(flight.getDestinationCode())
            .scheduledDeparture(flight.getScheduledDeparture())
            .scheduledArrival(flight.getScheduledArrival())
            .cabinClass(cabinClass)
            .passengerCount(paxCount)
            .baseFareUnit(baseUnit)
            .currentFareUnit(effectiveUnit)
            .priceFreezeApplied(freeze != null)
            .lockCode(freeze != null ? freeze.getLockCode() : null)
            .lockedUnitFare(freeze != null ? freeze.getLockedUnitFare() : null)
            .freezeExpiresAt(freeze != null ? freeze.getExpiresAt() : null)
            .baseFareTotal(baseFareTotal)
            .dynamicAdjustmentTotal(dynamicAdjTotal)
            .subtotal(subtotal)
            .couponCode(appliedCoupon)
            .discountAmount(discount)
            .passengerServiceFee(psf)
            .convenienceFee(convFee)
            .gstRatePercent(rule.getGstRatePercent())
            .gstAmount(gstAmount)
            .seatChargesTotal(safeSeatCharges)
            .totalPayable(totalPayable)
            .build();
    }

    private void verifyOwnership(FlightBooking booking, User user, String guestSessionId) {
        if (booking.getUser() != null) {
            if (user == null || !booking.getUser().getId().equals(user.getId())) {
                throw new AccessDeniedException("You do not have permission to access this booking.");
            }
            return;
        }
        if (guestSessionId == null || !guestSessionId.equals(booking.getGuestSessionId())) {
            throw new AccessDeniedException("You do not have permission to access this booking.");
        }
    }

    private BookingResponseDto toResponseDto(FlightBooking b, BookingPayment pay) {
        Flight f = b.getFlight();
        return BookingResponseDto.builder()
            .id(b.getId())
            .bookingReference(b.getBookingReference())
            .invoiceNumber(b.getInvoiceNumber())
            .bookingStatus(b.getBookingStatus())
            .flightId(f.getId())
            .flightNumber(f.getFlightNumber())
            .airline(f.getAirline())
            .originCity(f.getOriginCity())
            .originCode(f.getOriginCode())
            .destinationCity(f.getDestinationCity())
            .destinationCode(f.getDestinationCode())
            .scheduledDeparture(f.getScheduledDeparture())
            .scheduledArrival(f.getScheduledArrival())
            .cabinClass(b.getCabinClass())
            .passengerCount(b.getPassengerCount())
            .contactEmail(b.getContactEmail())
            .contactPhone(b.getContactPhone())
            .couponCode(b.getCouponCode())
            .baseFareTotal(b.getBaseFareTotal())
            .dynamicAdjustmentTotal(b.getDynamicAdjustmentTotal())
            .subtotal(b.getSubtotal())
            .discountAmount(b.getDiscountAmount())
            .passengerServiceFee(b.getPassengerServiceFee())
            .convenienceFee(b.getConvenienceFee())
            .gstAmount(b.getGstAmount())
            .seatChargesTotal(b.getSeatChargesTotal())
            .totalPayable(b.getTotalPayable())
            .paymentMethod(pay != null ? pay.getPaymentMethod() : null)
            .paymentStatus(pay != null ? pay.getPaymentStatus() : null)
            .paymentReference(pay != null ? pay.getPaymentReference() : null)
            .createdAt(b.getCreatedAt())
            .passengers(b.getPassengers().stream()
                .map(p -> PassengerDto.builder()
                    .id(p.getId())
                    .fullName(p.getFullName())
                    .age(p.getAge())
                    .gender(p.getGender())
                    .allocatedFare(p.getAllocatedFare())
                    .passengerStatus(p.getPassengerStatus())
                    .seatId(p.getSeatId())
                    .seatNumber(p.getSeatNumber())
                    .seatCategory(p.getSeatCategory())
                    .seatCharge(p.getSeatCharge())
                    .build())
                .toList())
            .build();
    }
}
