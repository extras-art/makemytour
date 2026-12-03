package com.makemytour.flightstatus;

import com.makemytour.flight.Flight;
import com.makemytour.flight.FlightRepository;
import com.makemytour.flightstatus.dto.FlightNotificationDto;
import com.makemytour.flightstatus.dto.FlightStatusDto;
import com.makemytour.flightstatus.dto.SimulatorUpdateRequest;
import com.makemytour.flightstatus.entity.FlightNotification;
import com.makemytour.flightstatus.entity.TrackedFlight;
import com.makemytour.flightstatus.enums.FlightStatusEnum;
import com.makemytour.flightstatus.notification.FlightNotificationService;
import com.makemytour.flightstatus.repository.FlightNotificationRepository;
import com.makemytour.flightstatus.repository.FlightStatusHistoryRepository;
import com.makemytour.flightstatus.repository.TrackedFlightRepository;
import com.makemytour.flightstatus.service.FlightStatusService;
import com.makemytour.flightstatus.simulator.FlightSimulatorService;
import com.makemytour.user.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class FlightSimulatorAndNotificationTest {

    @Mock
    private FlightRepository flightRepository;
    @Mock
    private FlightStatusHistoryRepository historyRepository;
    @Mock
    private TrackedFlightRepository trackedFlightRepository;
    @Mock
    private FlightNotificationRepository notificationRepository;

    private FlightStatusService statusService;
    private FlightNotificationService notificationService;
    private FlightSimulatorService simulatorService;

    private Flight flight;
    private User user;

    @BeforeEach
    void setUp() {
        statusService = new FlightStatusService(flightRepository, trackedFlightRepository);
        notificationService = new FlightNotificationService(notificationRepository, trackedFlightRepository);
        simulatorService = new FlightSimulatorService(
            flightRepository, historyRepository, notificationService, statusService
        );

        flight = Flight.builder()
            .id(1L)
            .flightNumber("6E301")
            .airline("IndiGo")
            .originCity("Delhi")
            .originCode("DEL")
            .destinationCity("Bengaluru")
            .destinationCode("BLR")
            .scheduledDeparture(LocalDateTime.of(2026, 12, 1, 14, 0))
            .revisedDeparture(LocalDateTime.of(2026, 12, 1, 14, 0))
            .scheduledArrival(LocalDateTime.of(2026, 12, 1, 16, 45))
            .estimatedArrival(LocalDateTime.of(2026, 12, 1, 16, 45))
            .currentStatus(FlightStatusEnum.ON_TIME)
            .statusDisplay("On Time")
            .delayMinutes(0)
            .terminal("T1")
            .gate("Gate B12")
            .progressPercentage(0)
            .eventVersion(1L)
            .lastUpdatedAt(LocalDateTime.now())
            .build();

        user = User.builder().id(5L).email("demo@makemytour.com").name("Demo").role("ROLE_USER").build();
    }

    @Test
    void testSimulatorDelayCalculationAndNotificationCreation() {
        when(flightRepository.findByFlightNumberIgnoreCase("6E301")).thenReturn(Optional.of(flight));
        when(flightRepository.save(any(Flight.class))).thenAnswer(inv -> inv.getArgument(0));
        when(trackedFlightRepository.findByFlightIdWithUser(1L))
            .thenReturn(List.of(TrackedFlight.builder().user(user).flight(flight).build()));
        when(notificationRepository.existsByUserIdAndEventKey(5L, "6E301:v2")).thenReturn(false);

        SimulatorUpdateRequest req = new SimulatorUpdateRequest();
        req.setStatus(FlightStatusEnum.DELAYED);
        req.setDelayMinutes(60);
        req.setReason("Adverse weather conditions.");

        FlightStatusDto updated = simulatorService.applyScenario("6E301", req);
        assertEquals(FlightStatusEnum.DELAYED, updated.getStatus());
        assertEquals(60, updated.getDelayMinutes());
        assertEquals(LocalDateTime.of(2026, 12, 1, 15, 0), updated.getRevisedDeparture());
        assertEquals(LocalDateTime.of(2026, 12, 1, 17, 45), updated.getEstimatedArrival());

        verify(historyRepository, times(1)).save(any());
        verify(notificationRepository, times(1)).save(any(FlightNotification.class));
    }

    @Test
    void testDuplicateNotificationPrevention() {
        when(trackedFlightRepository.findByFlightIdWithUser(1L))
            .thenReturn(List.of(TrackedFlight.builder().user(user).flight(flight).build()));
        when(notificationRepository.existsByUserIdAndEventKey(5L, "6E301:v1")).thenReturn(true);

        notificationService.notifyTrackedUsers(flight, FlightStatusEnum.SCHEDULED, flight.getScheduledArrival());
        verify(notificationRepository, never()).save(any());
    }

    @Test
    void testTerminalStateDoesNotTransition() {
        flight.setCurrentStatus(FlightStatusEnum.LANDED);
        when(flightRepository.findByFlightNumberIgnoreCase("6E301")).thenReturn(Optional.of(flight));

        FlightStatusDto res = simulatorService.advanceFlight("6E301");
        assertEquals(FlightStatusEnum.LANDED, res.getStatus());
        verify(flightRepository, never()).save(any());
    }

    @Test
    void testMarkNotificationRead() {
        FlightNotification notif = FlightNotification.builder()
            .id(99L)
            .user(user)
            .flight(flight)
            .flightNumber("6E301")
            .title("Flight 6E301 delayed")
            .message("Delayed by 1 hour.")
            .status(FlightStatusEnum.DELAYED)
            .eventKey("6E301:v2")
            .read(false)
            .createdAt(LocalDateTime.now())
            .build();
        when(notificationRepository.findByIdAndUserId(99L, 5L)).thenReturn(Optional.of(notif));

        FlightNotificationDto dto = notificationService.markAsRead(5L, 99L);
        assertTrue(dto.isRead());
        verify(notificationRepository).save(notif);
    }
}
