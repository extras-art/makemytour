package com.makemytour.seat.controller;

import com.makemytour.seat.dto.SeatDtos.*;
import com.makemytour.seat.service.SeatService;
import com.makemytour.user.AuthService;
import com.makemytour.user.User;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/seats")
@RequiredArgsConstructor
public class SeatController {

    private final SeatService seatService;
    private final AuthService authService;

    private User resolveOptionalUser(Authentication auth) {
        if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getPrincipal())) {
            return null;
        }
        return authService.getUserEntityByEmail(auth.getName());
    }

    private User requireUser(Authentication auth) {
        User u = resolveOptionalUser(auth);
        if (u == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }
        return u;
    }

    @GetMapping("/flight/{flightId}")
    public ResponseEntity<SeatMapResponseDto> getSeatMap(
        @PathVariable Long flightId,
        @RequestHeader(value = "X-Guest-Session", required = false) String guestSessionId,
        Authentication auth
    ) {
        return ResponseEntity.ok(seatService.getSeatMap(flightId, resolveOptionalUser(auth), guestSessionId));
    }

    @PostMapping("/flight/{flightId}/hold")
    public ResponseEntity<SeatDto> holdSeat(
        @PathVariable Long flightId,
        @Valid @RequestBody SeatHoldRequest request,
        @RequestHeader(value = "X-Guest-Session", required = false) String guestSessionId
    ) {
        String sessionId = (request.getSessionId() != null && !request.getSessionId().isBlank())
            ? request.getSessionId()
            : guestSessionId;
        return ResponseEntity.ok(seatService.holdSeat(flightId, request.getSeatId(), sessionId));
    }

    @DeleteMapping("/flight/{flightId}/hold/{seatId}")
    public ResponseEntity<Void> releaseSeat(
        @PathVariable Long flightId,
        @PathVariable Long seatId,
        @RequestHeader(value = "X-Guest-Session", required = false) String guestSessionId
    ) {
        seatService.releaseSeat(flightId, seatId, guestSessionId);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/flight/{flightId}/validate")
    public ResponseEntity<SeatSelectionValidationDto> validateSelection(
        @PathVariable Long flightId,
        @Valid @RequestBody ValidateSeatSelectionRequest request,
        @RequestHeader(value = "X-Guest-Session", required = false) String guestSessionId
    ) {
        String sessionId = (request.getSessionId() != null && !request.getSessionId().isBlank())
            ? request.getSessionId()
            : guestSessionId;
        return ResponseEntity.ok(seatService.validateSelection(flightId, request.getSeatIds(), sessionId));
    }

    @GetMapping("/preferences")
    public ResponseEntity<SeatPreferenceDto> getPreferences(Authentication auth) {
        return ResponseEntity.ok(seatService.getPreference(requireUser(auth)));
    }

    @PutMapping("/preferences")
    public ResponseEntity<SeatPreferenceDto> savePreferences(
        @Valid @RequestBody SeatPreferenceRequest request,
        Authentication auth
    ) {
        return ResponseEntity.ok(seatService.savePreference(requireUser(auth), request.getPreferredPosition()));
    }
}
