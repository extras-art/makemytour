package com.makemytour.flightstatus.simulator;

import com.makemytour.common.ResourceNotFoundException;
import com.makemytour.flight.Flight;
import com.makemytour.flight.FlightRepository;
import com.makemytour.flightstatus.dto.FlightStatusDto;
import com.makemytour.flightstatus.dto.SimulatorUpdateRequest;
import com.makemytour.flightstatus.entity.FlightStatusHistory;
import com.makemytour.flightstatus.enums.FlightStatusEnum;
import com.makemytour.flightstatus.notification.FlightNotificationService;
import com.makemytour.flightstatus.repository.FlightStatusHistoryRepository;
import com.makemytour.flightstatus.service.FlightStatusService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

@Service
public class FlightSimulatorService {

    private final FlightRepository flightRepository;
    private final FlightStatusHistoryRepository historyRepository;
    private final FlightNotificationService notificationService;
    private final FlightStatusService flightStatusService;

    public FlightSimulatorService(
        FlightRepository flightRepository,
        FlightStatusHistoryRepository historyRepository,
        FlightNotificationService notificationService,
        FlightStatusService flightStatusService
    ) {
        this.flightRepository = flightRepository;
        this.historyRepository = historyRepository;
        this.notificationService = notificationService;
        this.flightStatusService = flightStatusService;
    }

    /**
     * Advances a flight through valid lifecycle transitions.
     * LANDED and CANCELLED are terminal states and do not transition further.
     */
    @Transactional
    public FlightStatusDto advanceFlight(String rawFlightNumber) {
        String fn = FlightStatusService.normalizeFlightNumber(rawFlightNumber);
        Flight flight = flightRepository.findByFlightNumberIgnoreCase(fn)
            .orElseThrow(() -> new ResourceNotFoundException("Flight not found: " + fn));

        FlightStatusEnum prevStatus = flight.getCurrentStatus();
        LocalDateTime prevEta = flight.getEstimatedArrival();

        if (prevStatus == FlightStatusEnum.LANDED || prevStatus == FlightStatusEnum.CANCELLED) {
            return flightStatusService.toDto(flight);
        }

        switch (prevStatus) {
            case SCHEDULED -> applyScenarioInternal(flight, FlightStatusEnum.ON_TIME, 0, null, 0);
            case ON_TIME -> applyScenarioInternal(flight, FlightStatusEnum.DELAYED, 60, "Adverse weather conditions.", 0);
            case DELAYED -> applyScenarioInternal(flight, FlightStatusEnum.BOARDING, 0, null, 0);
            case BOARDING -> applyScenarioInternal(flight, FlightStatusEnum.DEPARTED, 0, null, 0);
            case DEPARTED -> applyScenarioInternal(flight, FlightStatusEnum.IN_AIR, 0, null, 0);
            case IN_AIR -> applyScenarioInternal(flight, FlightStatusEnum.LANDED, 0, null, 0);
            default -> {
                return flightStatusService.toDto(flight);
            }
        }

        flight = flightRepository.save(flight);
        recordHistory(flight);
        notificationService.notifyTrackedUsers(flight, prevStatus, prevEta);
        return flightStatusService.toDto(flight);
    }

    @Transactional
    public FlightStatusDto applyScenario(String rawFlightNumber, SimulatorUpdateRequest req) {
        String fn = FlightStatusService.normalizeFlightNumber(rawFlightNumber);
        Flight flight = flightRepository.findByFlightNumberIgnoreCase(fn)
            .orElseThrow(() -> new ResourceNotFoundException("Flight not found: " + fn));

        FlightStatusEnum prevStatus = flight.getCurrentStatus();
        LocalDateTime prevEta = flight.getEstimatedArrival();

        applyScenarioInternal(
            flight,
            req.getStatus(),
            req.getDelayMinutes(),
            req.getReason(),
            req.getEtaOffsetMinutes()
        );

        flight = flightRepository.save(flight);
        recordHistory(flight);
        notificationService.notifyTrackedUsers(flight, prevStatus, prevEta);
        return flightStatusService.toDto(flight);
    }

    @Transactional
    public List<FlightStatusDto> resetDemoFlights() {
        LocalDate today = LocalDate.now();
        resetSingleDemo("AI101", LocalDateTime.of(today, LocalTime.of(10, 30)), LocalDateTime.of(today, LocalTime.of(12, 45)),
            FlightStatusEnum.DELAYED, 60, "Adverse weather conditions.");
        resetSingleDemo("6E301", LocalDateTime.of(today, LocalTime.of(14, 0)), LocalDateTime.of(today, LocalTime.of(16, 45)),
            FlightStatusEnum.ON_TIME, 0, null);
        resetSingleDemo("UK801", LocalDateTime.of(today, LocalTime.of(11, 15)), LocalDateTime.of(today, LocalTime.of(12, 30)),
            FlightStatusEnum.BOARDING, 0, null);
        resetSingleDemo("SG405", LocalDateTime.of(today, LocalTime.of(15, 30)), LocalDateTime.of(today, LocalTime.of(16, 45)),
            FlightStatusEnum.CANCELLED, 0, "Operational reasons.");
        resetSingleDemo("AI202", LocalDateTime.of(today, LocalTime.of(9, 15)), LocalDateTime.of(today, LocalTime.of(11, 20)),
            FlightStatusEnum.IN_AIR, 0, null);

        return flightStatusService.getAllFlights();
    }

    private void resetSingleDemo(
        String flightNumber,
        LocalDateTime schedDep,
        LocalDateTime schedArr,
        FlightStatusEnum status,
        int delayMinutes,
        String reason
    ) {
        flightRepository.findByFlightNumberIgnoreCase(flightNumber).ifPresent(flight -> {
            flight.setScheduledDeparture(schedDep);
            flight.setScheduledArrival(schedArr);
            applyScenarioInternal(flight, status, delayMinutes, reason, 0);
            flightRepository.save(flight);
            recordHistory(flight);
        });
    }

    private void applyScenarioInternal(
        Flight flight,
        FlightStatusEnum targetStatus,
        Integer delayMinutes,
        String reason,
        Integer etaOffsetMinutes
    ) {
        LocalDateTime schedDep = flight.getScheduledDeparture();
        LocalDateTime schedArr = flight.getScheduledArrival();

        flight.setCurrentStatus(targetStatus);
        flight.setEventVersion(flight.getEventVersion() + 1);
        flight.setLastUpdatedAt(LocalDateTime.now());

        switch (targetStatus) {
            case SCHEDULED -> {
                flight.setDelayMinutes(0);
                flight.setDelayReason(null);
                flight.setCancellationReason(null);
                flight.setRevisedDeparture(schedDep);
                flight.setEstimatedArrival(schedArr);
                flight.setActualArrival(null);
                flight.setProgressPercentage(0);
                flight.setStatusDisplay("Scheduled");
            }
            case ON_TIME -> {
                flight.setDelayMinutes(0);
                flight.setDelayReason(null);
                flight.setCancellationReason(null);
                flight.setRevisedDeparture(schedDep);
                flight.setEstimatedArrival(schedArr);
                flight.setActualArrival(null);
                flight.setProgressPercentage(0);
                flight.setStatusDisplay("On Time");
            }
            case DELAYED -> {
                int delay = (delayMinutes != null && delayMinutes > 0) ? delayMinutes : 60;
                flight.setDelayMinutes(delay);
                flight.setDelayReason(reason != null && !reason.isBlank() ? reason : "Adverse weather conditions.");
                flight.setCancellationReason(null);
                flight.setRevisedDeparture(schedDep.plusMinutes(delay));
                flight.setEstimatedArrival(schedArr.plusMinutes(delay));
                flight.setActualArrival(null);
                flight.setProgressPercentage(0);
                flight.setStatusDisplay("Delayed by " + formatDelay(delay));
            }
            case BOARDING -> {
                flight.setDelayMinutes(0);
                flight.setDelayReason(null);
                flight.setCancellationReason(null);
                flight.setRevisedDeparture(schedDep);
                flight.setEstimatedArrival(schedArr);
                flight.setActualArrival(null);
                flight.setProgressPercentage(15);
                flight.setStatusDisplay("Boarding is now in progress.");
            }
            case DEPARTED -> {
                flight.setDelayMinutes(0);
                flight.setDelayReason(null);
                flight.setCancellationReason(null);
                flight.setRevisedDeparture(schedDep);
                flight.setEstimatedArrival(schedArr);
                flight.setActualArrival(null);
                flight.setProgressPercentage(30);
                flight.setStatusDisplay("Departed (" + flight.getGate() + ")");
            }
            case IN_AIR -> {
                int offset = etaOffsetMinutes != null ? etaOffsetMinutes : 0;
                flight.setDelayMinutes(Math.max(0, offset));
                flight.setDelayReason(offset > 0 ? (reason != null && !reason.isBlank() ? reason : "En-route headwinds.") : null);
                flight.setCancellationReason(null);
                flight.setRevisedDeparture(schedDep);
                flight.setEstimatedArrival(schedArr.plusMinutes(offset));
                flight.setActualArrival(null);
                flight.setProgressPercentage(60);
                flight.setStatusDisplay(offset != 0 ? "In Air - ETA Adjusted" : "In Air - On Schedule");
            }
            case LANDED -> {
                flight.setCancellationReason(null);
                flight.setActualArrival(flight.getEstimatedArrival() != null ? flight.getEstimatedArrival() : schedArr);
                flight.setProgressPercentage(100);
                flight.setBaggageBelt("Belt " + ((flight.getId() != null ? flight.getId() % 6 : 0) + 1));
                flight.setStatusDisplay("Landed (" + flight.getBaggageBelt() + ")");
            }
            case CANCELLED -> {
                flight.setDelayMinutes(0);
                flight.setDelayReason(null);
                flight.setCancellationReason(reason != null && !reason.isBlank() ? reason : "Operational reasons.");
                flight.setRevisedDeparture(null);
                flight.setEstimatedArrival(null);
                flight.setActualArrival(null);
                flight.setProgressPercentage(0);
                flight.setStatusDisplay("Cancelled");
            }
        }
    }

    private void recordHistory(Flight flight) {
        String reason = flight.getCurrentStatus() == FlightStatusEnum.CANCELLED
            ? flight.getCancellationReason()
            : flight.getDelayReason();

        historyRepository.save(
            FlightStatusHistory.builder()
                .flight(flight)
                .status(flight.getCurrentStatus())
                .statusDisplay(flight.getStatusDisplay())
                .delayMinutes(flight.getDelayMinutes())
                .reason(reason)
                .estimatedArrival(flight.getEstimatedArrival())
                .recordedAt(LocalDateTime.now())
                .build()
        );
    }

    private String formatDelay(int minutes) {
        int hrs = minutes / 60;
        int mins = minutes % 60;
        if (hrs > 0 && mins > 0) return hrs + "h " + mins + "m";
        if (hrs > 0) return hrs == 1 ? "1 hour" : hrs + " hours";
        return mins + "m";
    }
}
