package com.makemytour.hotel.service;

import com.makemytour.common.BadRequestException;
import com.makemytour.common.ResourceNotFoundException;
import com.makemytour.hotel.dto.HotelDtos.*;
import com.makemytour.hotel.entity.*;
import com.makemytour.hotel.repository.*;
import com.makemytour.hotel.service.HotelCouponService.CouponEvalResult;
import com.makemytour.user.User;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.*;

@Service
@RequiredArgsConstructor
public class HotelBookingService {

    private final HotelRepository hotelRepository;
    private final HotelRoomTypeRepository roomTypeRepository;
    private final HotelRoomAvailabilityRepository availabilityRepository;
    private final HotelBookingRepository bookingRepository;
    private final HotelPaymentRepository paymentRepository;
    private final HotelCouponRepository couponRepository;
    private final HotelSearchService hotelSearchService;
    private final HotelCouponService couponService;

    @Transactional(readOnly = true)
    public HotelFareSummaryDto previewBooking(HotelBookingPreviewRequest req) {
        hotelSearchService.validateStayParams(
            req.getCheckIn(), req.getCheckOut(), req.getRoomCount(), req.getAdultCount(), req.getChildCount()
        );
        Hotel hotel = hotelRepository.findById(req.getHotelId())
            .filter(Hotel::isActive)
            .orElseThrow(() -> new ResourceNotFoundException("Hotel not found: " + req.getHotelId()));
        HotelRoomType room = roomTypeRepository.findById(req.getRoomTypeId())
            .filter(r -> r.isActive() && r.getHotel().getId().equals(hotel.getId()))
            .orElseThrow(() -> new ResourceNotFoundException("Room type not found for this hotel."));

        if (!hotelSearchService.fitsGuests(room, req.getRoomCount(), req.getAdultCount(), req.getChildCount())) {
            throw new BadRequestException(
                "Selected room capacity (" + room.getMaxAdults() + " adults, " + room.getMaxChildren()
                    + " children per room) is insufficient for " + req.getAdultCount() + " adult(s) and "
                    + req.getChildCount() + " child(ren) in " + req.getRoomCount() + " room(s)."
            );
        }

        int nights = hotelSearchService.calculateNights(req.getCheckIn(), req.getCheckOut());
        int avail = hotelSearchService.computeMinAvailableRooms(room, req.getCheckIn(), req.getCheckOut(), nights);

        FareCalculation calc = calculateFare(hotel, room, nights, req.getRoomCount(), req.getCouponCode());

        return HotelFareSummaryDto.builder()
            .hotelId(hotel.getId())
            .hotelName(hotel.getName())
            .hotelLocation(hotel.getLocality() + ", " + hotel.getDestinationCity())
            .hotelAddress(hotel.getAddress())
            .roomTypeId(room.getId())
            .roomName(room.getRoomName())
            .roomCategory(room.getRoomCategory())
            .bedConfiguration(room.getBedConfiguration())
            .roomSizeSqft(room.getRoomSizeSqft())
            .roomView(room.getRoomView())
            .mealPlan(room.getMealPlan())
            .cancellationPolicy(hotel.getCancellationPolicy())
            .checkIn(req.getCheckIn())
            .checkOut(req.getCheckOut())
            .nights(nights)
            .roomCount(req.getRoomCount())
            .adultCount(req.getAdultCount())
            .childCount(req.getChildCount())
            .availableRooms(avail)
            .available(avail >= req.getRoomCount())
            .pricePerNight(room.getPricePerNight())
            .baseAmount(calc.baseAmount())
            .offerText(hotel.getOfferText())
            .propertyDiscountAmount(calc.propertyDiscount())
            .couponCode(calc.couponCode())
            .couponDiscountAmount(calc.couponDiscount())
            .totalDiscountAmount(calc.totalDiscount())
            .serviceFee(calc.serviceFee())
            .taxRatePercent(calc.taxRate())
            .taxAmount(calc.taxAmount())
            .totalAmount(calc.totalAmount())
            .build();
    }

    @Transactional
    public HotelBookingResponseDto createBooking(CreateHotelBookingRequest req, User user, String guestSessionId) {
        hotelSearchService.validateStayParams(
            req.getCheckIn(), req.getCheckOut(), req.getRoomCount(), req.getAdultCount(), req.getChildCount()
        );
        Hotel hotel = hotelRepository.findById(req.getHotelId())
            .filter(Hotel::isActive)
            .orElseThrow(() -> new ResourceNotFoundException("Hotel not found: " + req.getHotelId()));
        HotelRoomType room = roomTypeRepository.findById(req.getRoomTypeId())
            .filter(r -> r.isActive() && r.getHotel().getId().equals(hotel.getId()))
            .orElseThrow(() -> new ResourceNotFoundException("Room type not found for this hotel."));

        if (!hotelSearchService.fitsGuests(room, req.getRoomCount(), req.getAdultCount(), req.getChildCount())) {
            throw new BadRequestException("Guest count exceeds selected room capacity.");
        }

        int nights = hotelSearchService.calculateNights(req.getCheckIn(), req.getCheckOut());
        int avail = hotelSearchService.computeMinAvailableRooms(room, req.getCheckIn(), req.getCheckOut(), nights);
        if (avail < req.getRoomCount()) {
            throw new BadRequestException("Insufficient rooms available for the selected dates. Please choose another room or date.");
        }

        FareCalculation calc = calculateFare(hotel, room, nights, req.getRoomCount(), req.getCouponCode());

        String ref = "MMTH-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        String inv = "INVH-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();

        HotelBooking booking = HotelBooking.builder()
            .bookingReference(ref)
            .invoiceNumber(inv)
            .user(user)
            .guestSessionId(user == null ? guestSessionId : null)
            .hotel(hotel)
            .roomType(room)
            .roomCategory(room.getRoomCategory())
            .upgradedFromRoomName(req.getUpgradedFromRoomName())
            .preferenceSnapshot(req.getPreferenceSnapshot())
            .checkIn(req.getCheckIn())
            .checkOut(req.getCheckOut())
            .nights(nights)
            .roomCount(req.getRoomCount())
            .adultCount(req.getAdultCount())
            .childCount(req.getChildCount())
            .pricePerNight(room.getPricePerNight())
            .baseAmount(calc.baseAmount())
            .propertyDiscountAmount(calc.propertyDiscount())
            .couponCode(calc.couponCode())
            .couponDiscountAmount(calc.couponDiscount())
            .discountAmount(calc.totalDiscount())
            .serviceFee(calc.serviceFee())
            .taxAmount(calc.taxAmount())
            .totalAmount(calc.totalAmount())
            .contactName(req.getContactName().trim())
            .contactEmail(req.getContactEmail().trim())
            .contactPhone(req.getContactPhone().trim())
            .specialRequests(req.getSpecialRequests() != null ? req.getSpecialRequests().trim() : null)
            .cancellationPolicySnapshot(hotel.getCancellationPolicy())
            .bookingStatus("PENDING_PAYMENT")
            .paymentStatus("PENDING")
            .build();

        for (HotelGuestInput g : req.getGuests()) {
            booking.getGuests().add(HotelBookingGuest.builder()
                .booking(booking)
                .guestName(g.getGuestName().trim())
                .email(g.getEmail())
                .phone(g.getPhone())
                .guestType(g.getGuestType() != null ? g.getGuestType() : "ADULT")
                .roomNumber(Math.max(1, g.getRoomNumber()))
                .build());
        }

        booking = bookingRepository.save(booking);
        return toResponseDto(booking, null);
    }

    @Transactional
    public HotelBookingResponseDto simulatePayment(
        Long bookingId, SimulateHotelPaymentRequest req, User user, String guestSessionId
    ) {
        HotelBooking booking = bookingRepository.findByIdWithLock(bookingId)
            .orElseThrow(() -> new ResourceNotFoundException("Hotel booking not found: " + bookingId));
        verifyOwnership(booking, user, guestSessionId);

        if ("CONFIRMED".equals(booking.getBookingStatus()) && "SUCCESS".equals(booking.getPaymentStatus())) {
            throw new BadRequestException("Payment has already been completed for this hotel booking.");
        }

        String method = req.getPaymentMethod().trim().toUpperCase();
        if (!List.of("UPI", "CARD", "NET_BANKING").contains(method)) {
            throw new BadRequestException("Unsupported payment method: " + method);
        }

        String outcome = req.getOutcome().trim().toUpperCase();
        if (!List.of("SUCCESS", "FAILED", "CANCELLED").contains(outcome)) {
            throw new BadRequestException("Unsupported payment outcome: " + outcome);
        }

        String payRef = "HPAY-" + UUID.randomUUID().toString().substring(0, 10).toUpperCase();

        if (!"SUCCESS".equals(outcome)) {
            booking.setPaymentStatus(outcome);
            booking.setBookingStatus("FAILED".equals(outcome) ? "FAILED" : "CANCELLED");
            bookingRepository.save(booking);

            HotelPayment pay = paymentRepository.save(HotelPayment.builder()
                .booking(booking)
                .paymentReference(payRef)
                .paymentMethod(method)
                .amount(booking.getTotalAmount())
                .status(outcome)
                .build());

            return toResponseDto(booking, pay);
        }

        // Atomic inventory lock and deduction across all stay nights
        HotelRoomType room = booking.getRoomType();
        List<HotelRoomAvailability> rows = availabilityRepository.findForStayWithLock(
            room.getId(), booking.getCheckIn(), booking.getCheckOut()
        );
        Map<LocalDate, HotelRoomAvailability> byDate = new HashMap<>();
        for (HotelRoomAvailability row : rows) {
            byDate.put(row.getAvailabilityDate(), row);
        }

        List<HotelRoomAvailability> toSave = new ArrayList<>();
        for (int i = 0; i < booking.getNights(); i++) {
            LocalDate nightDate = booking.getCheckIn().plusDays(i);
            HotelRoomAvailability row = byDate.get(nightDate);
            if (row == null) {
                row = HotelRoomAvailability.builder()
                    .roomType(room)
                    .availabilityDate(nightDate)
                    .availableRooms(room.getTotalInventory())
                    .build();
            }
            if (row.getAvailableRooms() < booking.getRoomCount()) {
                throw new BadRequestException(
                    "Room inventory is no longer available for " + nightDate + ". Please choose another room or date."
                );
            }
            row.setAvailableRooms(row.getAvailableRooms() - booking.getRoomCount());
            toSave.add(row);
        }
        availabilityRepository.saveAll(toSave);

        if (booking.getCouponCode() != null && !booking.getCouponCode().isBlank()) {
            couponRepository.findByCodeIgnoreCase(booking.getCouponCode()).ifPresent(c -> {
                c.setUsedCount(c.getUsedCount() + 1);
                couponRepository.save(c);
            });
        }

        booking.setBookingStatus("CONFIRMED");
        booking.setPaymentStatus("SUCCESS");
        bookingRepository.save(booking);

        HotelPayment pay = paymentRepository.save(HotelPayment.builder()
            .booking(booking)
            .paymentReference(payRef)
            .paymentMethod(method)
            .amount(booking.getTotalAmount())
            .status("SUCCESS")
            .build());

        return toResponseDto(booking, pay);
    }

    @Transactional(readOnly = true)
    public HotelBookingResponseDto getBooking(Long bookingId, User user, String guestSessionId) {
        HotelBooking booking = bookingRepository.findById(bookingId)
            .orElseThrow(() -> new ResourceNotFoundException("Hotel booking not found: " + bookingId));
        verifyOwnership(booking, user, guestSessionId);
        HotelPayment pay = paymentRepository.findTopByBookingIdOrderByCreatedAtDesc(bookingId).orElse(null);
        return toResponseDto(booking, pay);
    }

    @Transactional(readOnly = true)
    public HotelInvoiceDto getInvoice(Long bookingId, User user, String guestSessionId) {
        HotelBooking b = bookingRepository.findById(bookingId)
            .orElseThrow(() -> new ResourceNotFoundException("Hotel booking not found: " + bookingId));
        verifyOwnership(b, user, guestSessionId);
        HotelPayment pay = paymentRepository.findTopByBookingIdOrderByCreatedAtDesc(bookingId).orElse(null);

        return HotelInvoiceDto.builder()
            .invoiceNumber(b.getInvoiceNumber())
            .bookingReference(b.getBookingReference())
            .invoiceDate(b.getCreatedAt())
            .hotelName(b.getHotel().getName())
            .hotelAddress(b.getHotel().getAddress())
            .roomName(b.getRoomType().getRoomName())
            .roomCategory(b.getRoomCategory() != null ? b.getRoomCategory() : b.getRoomType().getRoomCategory())
            .bedConfiguration(b.getRoomType().getBedConfiguration())
            .roomView(b.getRoomType().getRoomView())
            .upgradedFromRoomName(b.getUpgradedFromRoomName())
            .mealPlan(b.getRoomType().getMealPlan())
            .checkIn(b.getCheckIn())
            .checkOut(b.getCheckOut())
            .nights(b.getNights())
            .roomCount(b.getRoomCount())
            .adultCount(b.getAdultCount())
            .childCount(b.getChildCount())
            .contactName(b.getContactName())
            .contactEmail(b.getContactEmail())
            .contactPhone(b.getContactPhone())
            .guests(b.getGuests().stream().map(this::toGuestDto).toList())
            .pricePerNight(b.getPricePerNight())
            .baseAmount(b.getBaseAmount())
            .propertyDiscountAmount(b.getPropertyDiscountAmount())
            .couponCode(b.getCouponCode())
            .couponDiscountAmount(b.getCouponDiscountAmount())
            .serviceFee(b.getServiceFee())
            .taxAmount(b.getTaxAmount())
            .totalPaid(b.getTotalAmount())
            .paymentMethod(pay != null ? pay.getPaymentMethod() : "N/A")
            .paymentStatus(b.getPaymentStatus())
            .paymentReference(pay != null ? pay.getPaymentReference() : "N/A")
            .cancellationPolicy(b.getCancellationPolicySnapshot())
            .build();
    }

    @Transactional(readOnly = true)
    public List<HotelBookingResponseDto> getMyBookings(User user) {
        return bookingRepository.findByUserIdOrderByCreatedAtDesc(user.getId()).stream()
            .map(b -> {
                HotelPayment pay = paymentRepository.findTopByBookingIdOrderByCreatedAtDesc(b.getId()).orElse(null);
                return toResponseDto(b, pay);
            })
            .toList();
    }

    private FareCalculation calculateFare(
        Hotel hotel, HotelRoomType room, int nights, int roomCount, String rawCouponCode
    ) {
        BigDecimal baseAmount = room.getPricePerNight()
            .multiply(BigDecimal.valueOf((long) nights * roomCount))
            .setScale(2, RoundingMode.HALF_UP);

        BigDecimal offerPct = hotel.getOfferDiscountPercent() != null
            ? hotel.getOfferDiscountPercent() : BigDecimal.ZERO;
        BigDecimal propertyDiscount = baseAmount.multiply(offerPct)
            .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
        BigDecimal afterProp = baseAmount.subtract(propertyDiscount).max(BigDecimal.ZERO);

        CouponEvalResult couponEval = couponService.evaluateCoupon(rawCouponCode, afterProp);
        BigDecimal couponDiscount = couponEval.discountAmount();
        String appliedCode = couponEval.coupon() != null ? couponEval.coupon().getCode() : null;

        BigDecimal totalDiscount = propertyDiscount.add(couponDiscount).setScale(2, RoundingMode.HALF_UP);
        BigDecimal taxable = afterProp.subtract(couponDiscount).max(BigDecimal.ZERO);

        BigDecimal effectiveNight = room.getPricePerNight()
            .subtract(room.getPricePerNight().multiply(offerPct).divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP));
        BigDecimal taxRate = hotelSearchService.gstRateForNightlyRate(effectiveNight);
        BigDecimal taxAmount = taxable.multiply(taxRate).divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
        BigDecimal serviceFee = HotelSearchService.SERVICE_FEE_PER_BOOKING;
        BigDecimal total = taxable.add(taxAmount).add(serviceFee).setScale(2, RoundingMode.HALF_UP);

        return new FareCalculation(
            baseAmount, propertyDiscount, appliedCode, couponDiscount, totalDiscount, serviceFee, taxRate, taxAmount, total
        );
    }

    private void verifyOwnership(HotelBooking b, User user, String guestSessionId) {
        if (b.getUser() != null) {
            if (user == null || !b.getUser().getId().equals(user.getId())) {
                throw new AccessDeniedException("You do not have permission to access this hotel booking.");
            }
            return;
        }
        if (b.getGuestSessionId() != null) {
            if (guestSessionId == null || !b.getGuestSessionId().equals(guestSessionId)) {
                throw new AccessDeniedException("You do not have permission to access this guest hotel booking.");
            }
        }
    }

    private HotelGuestInput toGuestDto(HotelBookingGuest g) {
        HotelGuestInput dto = new HotelGuestInput();
        dto.setGuestName(g.getGuestName());
        dto.setEmail(g.getEmail());
        dto.setPhone(g.getPhone());
        dto.setGuestType(g.getGuestType());
        dto.setRoomNumber(g.getRoomNumber());
        return dto;
    }

    private HotelBookingResponseDto toResponseDto(HotelBooking b, HotelPayment pay) {
        return HotelBookingResponseDto.builder()
            .id(b.getId())
            .bookingReference(b.getBookingReference())
            .invoiceNumber(b.getInvoiceNumber())
            .bookingStatus(b.getBookingStatus())
            .paymentStatus(b.getPaymentStatus())
            .hotelId(b.getHotel().getId())
            .hotelName(b.getHotel().getName())
            .hotelCity(b.getHotel().getDestinationCity())
            .hotelLocality(b.getHotel().getLocality())
            .hotelAddress(b.getHotel().getAddress())
            .hotelImageUrl(b.getHotel().getPrimaryImageUrl())
            .roomTypeId(b.getRoomType().getId())
            .roomName(b.getRoomType().getRoomName())
            .roomCategory(b.getRoomCategory() != null ? b.getRoomCategory() : b.getRoomType().getRoomCategory())
            .bedConfiguration(b.getRoomType().getBedConfiguration())
            .roomSizeSqft(b.getRoomType().getRoomSizeSqft())
            .roomView(b.getRoomType().getRoomView())
            .upgradedFromRoomName(b.getUpgradedFromRoomName())
            .preferenceSnapshot(b.getPreferenceSnapshot())
            .mealPlan(b.getRoomType().getMealPlan())
            .checkInTime(b.getHotel().getCheckInTime())
            .checkOutTime(b.getHotel().getCheckOutTime())
            .checkIn(b.getCheckIn())
            .checkOut(b.getCheckOut())
            .nights(b.getNights())
            .roomCount(b.getRoomCount())
            .adultCount(b.getAdultCount())
            .childCount(b.getChildCount())
            .pricePerNight(b.getPricePerNight())
            .baseAmount(b.getBaseAmount())
            .propertyDiscountAmount(b.getPropertyDiscountAmount())
            .couponCode(b.getCouponCode())
            .couponDiscountAmount(b.getCouponDiscountAmount())
            .discountAmount(b.getDiscountAmount())
            .serviceFee(b.getServiceFee())
            .taxAmount(b.getTaxAmount())
            .totalAmount(b.getTotalAmount())
            .contactName(b.getContactName())
            .contactEmail(b.getContactEmail())
            .contactPhone(b.getContactPhone())
            .specialRequests(b.getSpecialRequests())
            .cancellationPolicy(b.getCancellationPolicySnapshot())
            .paymentMethod(pay != null ? pay.getPaymentMethod() : null)
            .paymentReference(pay != null ? pay.getPaymentReference() : null)
            .createdAt(b.getCreatedAt())
            .guests(b.getGuests().stream().map(this::toGuestDto).toList())
            .build();
    }

    private record FareCalculation(
        BigDecimal baseAmount,
        BigDecimal propertyDiscount,
        String couponCode,
        BigDecimal couponDiscount,
        BigDecimal totalDiscount,
        BigDecimal serviceFee,
        BigDecimal taxRate,
        BigDecimal taxAmount,
        BigDecimal totalAmount
    ) {}
}
