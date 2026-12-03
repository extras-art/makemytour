package com.makemytour.hotel.controller;

import com.makemytour.hotel.dto.HotelDtos.*;
import com.makemytour.hotel.service.HotelBookingService;
import com.makemytour.hotel.service.HotelCouponService;
import com.makemytour.hotel.service.HotelSearchService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/hotels")
@RequiredArgsConstructor
public class HotelController {

    private final HotelSearchService hotelSearchService;
    private final HotelCouponService couponService;
    private final HotelBookingService hotelBookingService;

    @GetMapping("/destinations")
    public ResponseEntity<List<String>> getDestinations() {
        return ResponseEntity.ok(hotelSearchService.getDestinations());
    }

    @GetMapping("/search")
    public ResponseEntity<List<HotelSearchResultDto>> searchHotels(
        @RequestParam(required = false) String destination,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate checkIn,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate checkOut,
        @RequestParam(defaultValue = "1") int rooms,
        @RequestParam(defaultValue = "2") int adults,
        @RequestParam(defaultValue = "0") int children,
        @RequestParam(required = false) BigDecimal minPrice,
        @RequestParam(required = false) BigDecimal maxPrice,
        @RequestParam(required = false) String propertyType,
        @RequestParam(required = false) Integer starRating,
        @RequestParam(required = false) BigDecimal minRating,
        @RequestParam(required = false) List<String> amenities,
        @RequestParam(required = false) Boolean freeCancellation,
        @RequestParam(required = false) Boolean breakfastIncluded,
        @RequestParam(defaultValue = "recommended") String sortBy
    ) {
        LocalDate effectiveCheckIn = checkIn != null ? checkIn : LocalDate.now().plusDays(1);
        LocalDate effectiveCheckOut = checkOut != null ? checkOut : effectiveCheckIn.plusDays(2);
        return ResponseEntity.ok(hotelSearchService.searchHotels(
            destination, effectiveCheckIn, effectiveCheckOut, rooms, adults, children,
            minPrice, maxPrice, propertyType, starRating, minRating, amenities,
            freeCancellation, breakfastIncluded, sortBy
        ));
    }

    @GetMapping("/{hotelId}")
    public ResponseEntity<HotelDetailsDto> getHotelDetails(
        @PathVariable Long hotelId,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate checkIn,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate checkOut,
        @RequestParam(defaultValue = "1") int rooms,
        @RequestParam(defaultValue = "2") int adults,
        @RequestParam(defaultValue = "0") int children
    ) {
        LocalDate effectiveCheckIn = checkIn != null ? checkIn : LocalDate.now().plusDays(1);
        LocalDate effectiveCheckOut = checkOut != null ? checkOut : effectiveCheckIn.plusDays(2);
        return ResponseEntity.ok(hotelSearchService.getHotelDetails(
            hotelId, effectiveCheckIn, effectiveCheckOut, rooms, adults, children
        ));
    }

    @GetMapping("/{hotelId}/rooms")
    public ResponseEntity<List<RoomTypeDto>> getHotelRooms(
        @PathVariable Long hotelId,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate checkIn,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate checkOut,
        @RequestParam(defaultValue = "1") int rooms
    ) {
        LocalDate effectiveCheckIn = checkIn != null ? checkIn : LocalDate.now().plusDays(1);
        LocalDate effectiveCheckOut = checkOut != null ? checkOut : effectiveCheckIn.plusDays(2);
        return ResponseEntity.ok(hotelSearchService.getHotelRooms(hotelId, effectiveCheckIn, effectiveCheckOut, rooms));
    }

    @GetMapping("/rooms/{roomTypeId}/availability")
    public ResponseEntity<RoomAvailabilityDto> checkAvailability(
        @PathVariable Long roomTypeId,
        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate checkIn,
        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate checkOut,
        @RequestParam(defaultValue = "1") int rooms
    ) {
        return ResponseEntity.ok(hotelSearchService.checkRoomAvailability(roomTypeId, checkIn, checkOut, rooms));
    }

    @GetMapping("/coupons")
    public ResponseEntity<List<HotelCouponDto>> listCoupons() {
        return ResponseEntity.ok(couponService.listActiveCoupons());
    }

    @PostMapping("/coupons/validate")
    public ResponseEntity<ValidateHotelCouponResponse> validateCoupon(
        @Valid @RequestBody ValidateHotelCouponRequest request
    ) {
        HotelBookingPreviewRequest previewReq = new HotelBookingPreviewRequest();
        previewReq.setHotelId(request.getHotelId());
        previewReq.setRoomTypeId(request.getRoomTypeId());
        previewReq.setCheckIn(request.getCheckIn());
        previewReq.setCheckOut(request.getCheckOut());
        previewReq.setRoomCount(request.getRoomCount());
        previewReq.setAdultCount(1);
        previewReq.setChildCount(0);
        previewReq.setCouponCode(request.getCode());

        HotelFareSummaryDto summary = hotelBookingService.previewBooking(previewReq);
        return ResponseEntity.ok(ValidateHotelCouponResponse.builder()
            .valid(true)
            .code(summary.getCouponCode())
            .message("Coupon " + summary.getCouponCode() + " applied!")
            .discountAmount(summary.getCouponDiscountAmount())
            .build());
    }
}
