package com.makemytour.flightstatus.controller;

import com.makemytour.flightstatus.dto.BatchFlightRequest;
import com.makemytour.flightstatus.dto.FlightNotificationDto;
import com.makemytour.flightstatus.dto.FlightStatusDto;
import com.makemytour.flightstatus.dto.SimulatorUpdateRequest;
import com.makemytour.flightstatus.notification.FlightNotificationService;
import com.makemytour.flightstatus.service.FlightStatusService;
import com.makemytour.flightstatus.simulator.FlightSimulatorService;
import com.makemytour.user.AuthService;
import com.makemytour.user.User;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/flight-status")
public class FlightStatusController {

    private final FlightStatusService flightStatusService;
    private final FlightSimulatorService flightSimulatorService;
    private final FlightNotificationService notificationService;
    private final AuthService authService;

    public FlightStatusController(
        FlightStatusService flightStatusService,
        FlightSimulatorService flightSimulatorService,
        FlightNotificationService notificationService,
        AuthService authService
    ) {
        this.flightStatusService = flightStatusService;
        this.flightSimulatorService = flightSimulatorService;
        this.notificationService = notificationService;
        this.authService = authService;
    }

    // -------------------- PUBLIC FLIGHT STATUS SEARCH --------------------

    @GetMapping("/search")
    public ResponseEntity<FlightStatusDto> searchFlight(@RequestParam(value = "flightNumber", required = false) String flightNumber) {
        return ResponseEntity.ok(flightStatusService.getByFlightNumber(flightNumber));
    }

    @GetMapping("/all")
    public ResponseEntity<List<FlightStatusDto>> getAllFlights() {
        return ResponseEntity.ok(flightStatusService.getAllFlights());
    }

    @PostMapping("/batch")
    public ResponseEntity<List<FlightStatusDto>> getBatch(@RequestBody BatchFlightRequest request) {
        return ResponseEntity.ok(flightStatusService.getBatchByFlightNumbers(request.getFlightNumbers()));
    }

    // -------------------- PROTECTED USER TRACKING --------------------

    @GetMapping("/tracked")
    public ResponseEntity<List<FlightStatusDto>> getTrackedFlights(Authentication authentication) {
        User user = authService.getUserEntityByEmail(authentication.getName());
        return ResponseEntity.ok(flightStatusService.getTrackedFlights(user.getId()));
    }

    @PostMapping("/tracked/{flightNumber}")
    public ResponseEntity<FlightStatusDto> trackFlight(
        @PathVariable String flightNumber,
        Authentication authentication
    ) {
        User user = authService.getUserEntityByEmail(authentication.getName());
        return ResponseEntity.status(HttpStatus.CREATED).body(flightStatusService.trackFlight(user, flightNumber));
    }

    @DeleteMapping("/tracked/{flightNumber}")
    public ResponseEntity<Map<String, String>> untrackFlight(
        @PathVariable String flightNumber,
        Authentication authentication
    ) {
        User user = authService.getUserEntityByEmail(authentication.getName());
        flightStatusService.untrackFlight(user.getId(), flightNumber);
        return ResponseEntity.ok(Map.of("message", "Flight removed from tracking."));
    }

    // -------------------- PROTECTED NOTIFICATIONS --------------------

    @GetMapping("/notifications")
    public ResponseEntity<List<FlightNotificationDto>> getNotifications(Authentication authentication) {
        User user = authService.getUserEntityByEmail(authentication.getName());
        return ResponseEntity.ok(notificationService.getUserNotifications(user.getId()));
    }

    @PatchMapping("/notifications/{notificationId}/read")
    public ResponseEntity<FlightNotificationDto> markNotificationRead(
        @PathVariable Long notificationId,
        Authentication authentication
    ) {
        User user = authService.getUserEntityByEmail(authentication.getName());
        return ResponseEntity.ok(notificationService.markAsRead(user.getId(), notificationId));
    }

    @PatchMapping("/notifications/read-all")
    public ResponseEntity<Map<String, String>> markAllNotificationsRead(Authentication authentication) {
        User user = authService.getUserEntityByEmail(authentication.getName());
        notificationService.markAllAsRead(user.getId());
        return ResponseEntity.ok(Map.of("message", "All notifications marked as read."));
    }

    @DeleteMapping("/notifications")
    public ResponseEntity<Map<String, String>> clearNotifications(Authentication authentication) {
        User user = authService.getUserEntityByEmail(authentication.getName());
        notificationService.clearUserNotifications(user.getId());
        return ResponseEntity.ok(Map.of("message", "Notifications cleared."));
    }

    // -------------------- ADMIN-PROTECTED SIMULATOR --------------------

    @PostMapping("/simulator/{flightNumber}/advance")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<FlightStatusDto> advanceFlight(@PathVariable String flightNumber) {
        return ResponseEntity.ok(flightSimulatorService.advanceFlight(flightNumber));
    }

    @PostMapping("/simulator/{flightNumber}/scenario")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<FlightStatusDto> applyScenario(
        @PathVariable String flightNumber,
        @Valid @RequestBody SimulatorUpdateRequest request
    ) {
        return ResponseEntity.ok(flightSimulatorService.applyScenario(flightNumber, request));
    }

    @PostMapping("/simulator/reset")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<FlightStatusDto>> resetDemo() {
        return ResponseEntity.ok(flightSimulatorService.resetDemoFlights());
    }

    // -------------------- PUBLIC SINGLE FLIGHT LOOKUP --------------------

    @GetMapping("/{flightNumber}")
    public ResponseEntity<FlightStatusDto> getByFlightNumber(@PathVariable String flightNumber) {
        return ResponseEntity.ok(flightStatusService.getByFlightNumber(flightNumber));
    }
}
