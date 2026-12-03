package com.makemytour.hotel.controller;

import com.makemytour.hotel.dto.HotelDtos.*;
import com.makemytour.hotel.service.HotelBookingService;
import com.makemytour.user.AuthService;
import com.makemytour.user.User;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/hotel-bookings")
@RequiredArgsConstructor
public class HotelBookingController {

    private final HotelBookingService hotelBookingService;
    private final AuthService authService;

    private User resolveOptionalUser(Authentication auth) {
        if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getPrincipal())) {
            return null;
        }
        return authService.getUserEntityByEmail(auth.getName());
    }

    @PostMapping("/preview")
    public ResponseEntity<HotelFareSummaryDto> preview(@Valid @RequestBody HotelBookingPreviewRequest request) {
        return ResponseEntity.ok(hotelBookingService.previewBooking(request));
    }

    @PostMapping
    public ResponseEntity<HotelBookingResponseDto> createBooking(
        @Valid @RequestBody CreateHotelBookingRequest request,
        @RequestHeader(value = "X-Guest-Session", required = false) String guestSessionId,
        Authentication auth
    ) {
        User user = resolveOptionalUser(auth);
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(hotelBookingService.createBooking(request, user, guestSessionId));
    }

    @GetMapping("/my")
    public ResponseEntity<List<HotelBookingResponseDto>> getMyBookings(Authentication auth) {
        User user = resolveOptionalUser(auth);
        if (user == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }
        return ResponseEntity.ok(hotelBookingService.getMyBookings(user));
    }

    @GetMapping("/{bookingId}")
    public ResponseEntity<HotelBookingResponseDto> getBooking(
        @PathVariable Long bookingId,
        @RequestHeader(value = "X-Guest-Session", required = false) String guestSessionId,
        Authentication auth
    ) {
        User user = resolveOptionalUser(auth);
        return ResponseEntity.ok(hotelBookingService.getBooking(bookingId, user, guestSessionId));
    }

    @GetMapping("/{bookingId}/invoice")
    public ResponseEntity<HotelInvoiceDto> getInvoice(
        @PathVariable Long bookingId,
        @RequestHeader(value = "X-Guest-Session", required = false) String guestSessionId,
        Authentication auth
    ) {
        User user = resolveOptionalUser(auth);
        return ResponseEntity.ok(hotelBookingService.getInvoice(bookingId, user, guestSessionId));
    }

    @PostMapping("/{bookingId}/payment/simulate")
    public ResponseEntity<HotelBookingResponseDto> simulatePayment(
        @PathVariable Long bookingId,
        @Valid @RequestBody SimulateHotelPaymentRequest request,
        @RequestHeader(value = "X-Guest-Session", required = false) String guestSessionId,
        Authentication auth
    ) {
        User user = resolveOptionalUser(auth);
        return ResponseEntity.ok(hotelBookingService.simulatePayment(bookingId, request, user, guestSessionId));
    }
}
