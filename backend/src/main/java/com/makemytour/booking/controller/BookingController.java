package com.makemytour.booking.controller;

import com.makemytour.booking.dto.BookingDtos.*;
import com.makemytour.booking.service.BookingService;
import com.makemytour.user.AuthService;
import com.makemytour.user.User;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final BookingService bookingService;
    private final AuthService authService;

    public BookingController(BookingService bookingService, AuthService authService) {
        this.bookingService = bookingService;
        this.authService = authService;
    }

    @GetMapping("/coupons")
    public ResponseEntity<List<CouponDto>> getCoupons() {
        return ResponseEntity.ok(bookingService.listActiveCoupons());
    }

    @PostMapping("/preview")
    public ResponseEntity<FareSummaryDto> previewFare(
        @Valid @RequestBody BookingPreviewRequest request,
        @RequestHeader(value = "X-Guest-Session", required = false) String guestSessionId,
        Authentication authentication
    ) {
        return ResponseEntity.ok(bookingService.previewFare(request, resolveUser(authentication), guestSessionId));
    }

    @PostMapping
    public ResponseEntity<BookingResponseDto> createBooking(
        @Valid @RequestBody CreateBookingRequest request,
        @RequestHeader(value = "X-Guest-Session", required = false) String guestSessionId,
        Authentication authentication
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(bookingService.createBooking(request, resolveUser(authentication), guestSessionId));
    }

    @GetMapping("/my")
    public ResponseEntity<List<BookingResponseDto>> getMyBookings(Authentication authentication) {
        if (authentication == null || authentication.getName() == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        User user = authService.getUserEntityByEmail(authentication.getName());
        return ResponseEntity.ok(bookingService.getMyBookings(user));
    }

    @GetMapping("/{bookingId}")
    public ResponseEntity<BookingResponseDto> getBooking(
        @PathVariable Long bookingId,
        @RequestHeader(value = "X-Guest-Session", required = false) String guestSessionId,
        Authentication authentication
    ) {
        return ResponseEntity.ok(bookingService.getBooking(bookingId, resolveUser(authentication), guestSessionId));
    }

    @GetMapping("/{bookingId}/invoice")
    public ResponseEntity<InvoiceDto> getInvoice(
        @PathVariable Long bookingId,
        @RequestHeader(value = "X-Guest-Session", required = false) String guestSessionId,
        Authentication authentication
    ) {
        return ResponseEntity.ok(bookingService.getInvoice(bookingId, resolveUser(authentication), guestSessionId));
    }

    @PostMapping("/{bookingId}/payment/simulate")
    public ResponseEntity<BookingResponseDto> simulatePayment(
        @PathVariable Long bookingId,
        @Valid @RequestBody SimulatePaymentRequest request,
        @RequestHeader(value = "X-Guest-Session", required = false) String guestSessionId,
        Authentication authentication
    ) {
        return ResponseEntity.ok(
            bookingService.simulatePayment(bookingId, request, resolveUser(authentication), guestSessionId)
        );
    }

    private User resolveUser(Authentication authentication) {
        if (authentication == null || authentication.getName() == null) return null;
        return authService.getUserEntityByEmail(authentication.getName());
    }
}
