package com.makemytour.pricing.controller;

import com.makemytour.pricing.dto.PricingDtos.*;
import com.makemytour.pricing.service.DynamicPricingService;
import com.makemytour.pricing.service.PriceFreezeService;
import com.makemytour.pricing.service.PricingEventBroadcaster;
import com.makemytour.user.AuthService;
import com.makemytour.user.User;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.util.Map;

@RestController
@RequestMapping("/api/pricing")
public class PricingController {

    private final DynamicPricingService pricingService;
    private final PriceFreezeService priceFreezeService;
    private final PricingEventBroadcaster pricingEventBroadcaster;
    private final AuthService authService;

    public PricingController(
        DynamicPricingService pricingService,
        PriceFreezeService priceFreezeService,
        PricingEventBroadcaster pricingEventBroadcaster,
        AuthService authService
    ) {
        this.pricingService = pricingService;
        this.priceFreezeService = priceFreezeService;
        this.pricingEventBroadcaster = pricingEventBroadcaster;
        this.authService = authService;
    }

    @GetMapping(value = "/events", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter streamPricingEvents() {
        return pricingEventBroadcaster.subscribe();
    }

    @GetMapping("/flight/{flightId}")
    public ResponseEntity<PriceBreakdownDto> getFlightPrice(
        @PathVariable Long flightId,
        @RequestParam(defaultValue = "ECONOMY") String cabinClass
    ) {
        return ResponseEntity.ok(pricingService.getBreakdownForFlight(flightId, cabinClass));
    }

    @GetMapping("/flight/{flightId}/breakdown")
    public ResponseEntity<PriceBreakdownDto> getFlightBreakdown(
        @PathVariable Long flightId,
        @RequestParam(defaultValue = "ECONOMY") String cabinClass
    ) {
        return ResponseEntity.ok(pricingService.getBreakdownForFlight(flightId, cabinClass));
    }

    @GetMapping("/flight/{flightId}/history")
    public ResponseEntity<PriceHistoryResponseDto> getFlightHistory(
        @PathVariable Long flightId,
        @RequestParam(defaultValue = "14") int days,
        @RequestParam(defaultValue = "ECONOMY") String cabinClass
    ) {
        return ResponseEntity.ok(pricingService.getFlightHistory(flightId, cabinClass, days));
    }

    @PostMapping("/freeze/{flightId}")
    public ResponseEntity<PriceFreezeDto> freezePrice(
        @PathVariable Long flightId,
        @RequestParam(defaultValue = "ECONOMY") String cabinClass,
        @RequestHeader(value = "X-Guest-Session", required = false) String guestSessionId,
        Authentication authentication
    ) {
        User user = resolveUser(authentication);
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(priceFreezeService.createFreeze(flightId, cabinClass, user, guestSessionId));
    }

    @GetMapping("/freeze/flight/{flightId}")
    public ResponseEntity<PriceFreezeDto> getActiveFreezeForFlight(
        @PathVariable Long flightId,
        @RequestParam(defaultValue = "ECONOMY") String cabinClass,
        @RequestHeader(value = "X-Guest-Session", required = false) String guestSessionId,
        Authentication authentication
    ) {
        User user = resolveUser(authentication);
        PriceFreezeDto dto = priceFreezeService.getActiveForFlight(flightId, cabinClass, user, guestSessionId);
        return dto != null ? ResponseEntity.ok(dto) : ResponseEntity.noContent().build();
    }

    @GetMapping("/freeze/{lockId}")
    public ResponseEntity<PriceFreezeDto> getFreeze(
        @PathVariable String lockId,
        @RequestHeader(value = "X-Guest-Session", required = false) String guestSessionId,
        Authentication authentication
    ) {
        User user = resolveUser(authentication);
        return ResponseEntity.ok(priceFreezeService.getFreeze(lockId, user, guestSessionId));
    }

    @DeleteMapping("/freeze/{lockId}")
    public ResponseEntity<Map<String, String>> releaseFreeze(
        @PathVariable String lockId,
        @RequestHeader(value = "X-Guest-Session", required = false) String guestSessionId,
        Authentication authentication
    ) {
        User user = resolveUser(authentication);
        priceFreezeService.releaseFreeze(lockId, user, guestSessionId);
        return ResponseEntity.ok(Map.of("message", "Price freeze released."));
    }

    private User resolveUser(Authentication authentication) {
        if (authentication == null || authentication.getName() == null) return null;
        return authService.getUserEntityByEmail(authentication.getName());
    }
}
