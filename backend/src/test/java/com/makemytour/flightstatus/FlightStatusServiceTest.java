package com.makemytour.flightstatus;

import com.makemytour.common.BadRequestException;
import com.makemytour.common.ConflictException;
import com.makemytour.common.ResourceNotFoundException;
import com.makemytour.flight.Flight;
import com.makemytour.flight.FlightRepository;
import com.makemytour.flightstatus.dto.FlightStatusDto;
import com.makemytour.flightstatus.entity.TrackedFlight;
import com.makemytour.flightstatus.enums.FlightStatusEnum;
import com.makemytour.flightstatus.repository.TrackedFlightRepository;
import com.makemytour.flightstatus.service.FlightStatusService;
import com.makemytour.user.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class FlightStatusServiceTest {

    @Mock
    private FlightRepository flightRepository;

    @Mock
    private TrackedFlightRepository trackedFlightRepository;

    @InjectMocks
    private FlightStatusService flightStatusService;

    private Flight ai101;
    private Flight e301;
    private User user;

    @BeforeEach
    void setUp() {
        ai101 = Flight.builder()
            .id(1L)
            .flightNumber("AI101")
            .airline("Air India")
            .originCity("Mumbai")
            .originCode("BOM")
            .destinationCity("New Delhi")
            .destinationCode("DEL")
            .scheduledDeparture(LocalDateTime.of(2026, 12, 1, 10, 30))
            .revisedDeparture(LocalDateTime.of(2026, 12, 1, 11, 30))
            .scheduledArrival(LocalDateTime.of(2026, 12, 1, 12, 45))
            .estimatedArrival(LocalDateTime.of(2026, 12, 1, 13, 45))
            .currentStatus(FlightStatusEnum.DELAYED)
            .statusDisplay("Delayed by 1 hour")
            .delayMinutes(60)
            .delayReason("Adverse weather conditions.")
            .terminal("T2")
            .gate("Gate A4")
            .progressPercentage(0)
            .eventVersion(1L)
            .lastUpdatedAt(LocalDateTime.now())
            .build();

        e301 = Flight.builder()
            .id(2L)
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

        user = User.builder().id(10L).email("demo@makemytour.com").name("Demo").role("ROLE_USER").build();
    }

    @Test
    void testSearchFlight_ValidAndNormalized() {
        when(flightRepository.findByFlightNumberIgnoreCase("AI101")).thenReturn(Optional.of(ai101));

        FlightStatusDto dto = flightStatusService.getByFlightNumber("ai-101");
        assertEquals("AI101", dto.getFlightNumber());
        assertEquals(FlightStatusEnum.DELAYED, dto.getStatus());
        assertEquals(60, dto.getDelayMinutes());
        assertEquals(LocalDateTime.of(2026, 12, 1, 13, 45), dto.getEstimatedArrival());
    }

    @Test
    void testSearchFlight_InvalidOrNotFound() {
        assertThrows(BadRequestException.class, () -> flightStatusService.getByFlightNumber("  "));
        when(flightRepository.findByFlightNumberIgnoreCase("INVALID999")).thenReturn(Optional.empty());
        assertThrows(ResourceNotFoundException.class, () -> flightStatusService.getByFlightNumber("INVALID999"));
    }

    @Test
    void testTrackFlight_SuccessAndDuplicatePrevention() {
        when(flightRepository.findByFlightNumberIgnoreCase("AI101")).thenReturn(Optional.of(ai101));
        when(trackedFlightRepository.existsByUserIdAndFlightId(10L, 1L)).thenReturn(false).thenReturn(true);

        FlightStatusDto tracked = flightStatusService.trackFlight(user, "AI101");
        assertEquals("AI101", tracked.getFlightNumber());
        verify(trackedFlightRepository, times(1)).save(any(TrackedFlight.class));

        assertThrows(ConflictException.class, () -> flightStatusService.trackFlight(user, "AI101"));
    }

    @Test
    void testGetMultipleTrackedFlights() {
        when(trackedFlightRepository.findByUserIdWithFlightOrderByCreatedAtAsc(10L)).thenReturn(
            List.of(
                TrackedFlight.builder().user(user).flight(ai101).build(),
                TrackedFlight.builder().user(user).flight(e301).build()
            )
        );

        List<FlightStatusDto> list = flightStatusService.getTrackedFlights(10L);
        assertEquals(2, list.size());
        assertEquals("AI101", list.get(0).getFlightNumber());
        assertEquals("6E301", list.get(1).getFlightNumber());
    }
}
