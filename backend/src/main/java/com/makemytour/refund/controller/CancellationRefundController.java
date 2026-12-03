package com.makemytour.refund.controller;

import com.makemytour.user.User;
import com.makemytour.user.AuthService;
import com.makemytour.refund.dto.RefundDtos.*;
import com.makemytour.refund.service.CancellationRefundService;
import com.makemytour.refund.service.RefundEventBroadcaster;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class CancellationRefundController {

    private final CancellationRefundService cancellationRefundService;
    private final RefundEventBroadcaster refundEventBroadcaster;
    private final AuthService authService;

    private User requireUser(Authentication auth) {
        if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getPrincipal())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }
        return authService.getUserEntityByEmail(auth.getName());
    }

    @PostMapping("/bookings/{bookingId}/cancel/preview")
    public ResponseEntity<CancellationPreviewDto> previewCancellation(
            @PathVariable Long bookingId,
            @RequestBody(required = false) CancelPreviewRequest request,
            Authentication auth
    ) {
        User user = requireUser(auth);
        return ResponseEntity.ok(cancellationRefundService.previewCancellation(
            bookingId, user, request != null ? request : new CancelPreviewRequest()
        ));
    }

    @PostMapping("/bookings/{bookingId}/cancel")
    public ResponseEntity<CancellationResponseDto> cancelBooking(
            @PathVariable Long bookingId,
            @Valid @RequestBody CancelBookingRequest request,
            Authentication auth
    ) {
        User user = requireUser(auth);
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(cancellationRefundService.cancelBooking(bookingId, user, request));
    }

    @GetMapping("/bookings/{bookingId}/cancellations")
    public ResponseEntity<List<CancellationResponseDto>> getBookingCancellations(
            @PathVariable Long bookingId,
            Authentication auth
    ) {
        User user = requireUser(auth);
        return ResponseEntity.ok(cancellationRefundService.getBookingCancellations(bookingId, user));
    }

    @GetMapping(value = "/refunds/events", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter streamMyRefundEvents(Authentication auth) {
        User user = requireUser(auth);
        return refundEventBroadcaster.subscribe(user.getId());
    }

    @GetMapping("/refunds/my")
    public ResponseEntity<List<RefundDto>> getMyRefunds(Authentication auth) {
        User user = requireUser(auth);
        return ResponseEntity.ok(cancellationRefundService.getMyRefunds(user));
    }

    @GetMapping("/refunds/{refundId}")
    public ResponseEntity<RefundDto> getRefundById(@PathVariable Long refundId, Authentication auth) {
        User user = requireUser(auth);
        return ResponseEntity.ok(cancellationRefundService.getRefundForUser(refundId, user));
    }
}
