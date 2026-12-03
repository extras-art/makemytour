package com.makemytour.seat;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.makemytour.booking.dto.BookingDtos.*;
import com.makemytour.booking.service.BookingService;
import com.makemytour.flight.Flight;
import com.makemytour.flight.FlightRepository;
import com.makemytour.seat.dto.SeatDtos.*;
import com.makemytour.seat.entity.FlightSeat;
import com.makemytour.seat.repository.FlightSeatRepository;
import com.makemytour.seat.service.SeatService;
import com.makemytour.user.User;
import com.makemytour.user.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class SeatSelectionIntegrationTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;
    @Autowired private FlightRepository flightRepository;
    @Autowired private FlightSeatRepository seatRepository;
    @Autowired private SeatService seatService;
    @Autowired private BookingService bookingService;
    @Autowired private UserRepository userRepository;

    private User demoUser;
    private Flight flight;
    private List<FlightSeat> availableSeats;

    @BeforeEach
    void setup() {
        demoUser = userRepository.findByEmailIgnoreCase("demo@makemytour.com").orElseThrow();
        flight = flightRepository.findAll().stream()
            .filter(f -> f.getAvailableSeats() >= 4)
            .findFirst().orElseThrow();
        availableSeats = seatRepository.findByFlightIdOrderByRowNumberAscSeatLetterAsc(flight.getId())
            .stream()
            .filter(s -> "AVAILABLE".equals(s.getStatus()))
            .toList();
    }

    @Test
    void seatMapRetrievalShowsAvailableAndOccupiedDemoSeats() throws Exception {
        mockMvc.perform(get("/api/seats/flight/" + flight.getId()))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.flightId").value(flight.getId()))
            .andExpect(jsonPath("$.availableCount").value(org.hamcrest.Matchers.greaterThan(0)))
            .andExpect(jsonPath("$.occupiedCount").value(org.hamcrest.Matchers.greaterThan(0)))
            .andExpect(jsonPath("$.seats.length()").value(org.hamcrest.Matchers.greaterThan(20)));
    }

    @Test
    void holdReleaseAndDoubleBookingPrevention() {
        FlightSeat seat = availableSeats.get(0);

        var held = seatService.holdSeat(flight.getId(), seat.getId(), "sess-A");
        assertThat(held.isHeldByCurrentSession()).isTrue();

        // Another session cannot hold the same seat
        assertThatThrownBy(() -> seatService.holdSeat(flight.getId(), seat.getId(), "sess-B"))
            .hasMessageContaining("held");

        // Release from sess-A allows sess-B to hold it
        seatService.releaseSeat(flight.getId(), seat.getId(), "sess-A");
        var heldByB = seatService.holdSeat(flight.getId(), seat.getId(), "sess-B");
        assertThat(heldByB.isHeldByCurrentSession()).isTrue();
    }

    @Test
    void duplicateSeatAssignmentRejected() {
        FlightSeat seat = availableSeats.get(1);
        assertThatThrownBy(() -> seatService.validateSelection(flight.getId(), List.of(seat.getId(), seat.getId()), "sess-1"))
            .hasMessageContaining("Duplicate");
    }

    @Test
    void paymentFailureReleasesSeatAndSuccessConfirmsAndPersists() {
        FlightSeat s1 = availableSeats.get(2);
        FlightSeat s2 = availableSeats.get(3);
        BigDecimal expectedSeatTotal = s1.getPrice().add(s2.getPrice());

        BookingPreviewRequest prevReq = new BookingPreviewRequest();
        prevReq.setFlightId(flight.getId());
        prevReq.setCabinClass("ECONOMY");
        prevReq.setPassengerCount(2);
        prevReq.setSeatIds(List.of(s1.getId(), s2.getId()));

        var previewNoSeats = bookingService.previewFare(new BookingPreviewRequest() {{
            setFlightId(flight.getId());
            setCabinClass("ECONOMY");
            setPassengerCount(2);
        }}, demoUser, "sess-pay");
        var previewWithSeats = bookingService.previewFare(prevReq, demoUser, "sess-pay");

        assertThat(previewWithSeats.getSeatChargesTotal()).isEqualByComparingTo(expectedSeatTotal);
        assertThat(previewWithSeats.getTotalPayable())
            .isEqualByComparingTo(previewNoSeats.getTotalPayable().add(expectedSeatTotal));

        PassengerInput p1 = new PassengerInput();
        p1.setFullName("Rahul Sharma");
        p1.setAge(30);
        p1.setGender("MALE");
        p1.setSeatId(s1.getId());

        PassengerInput p2 = new PassengerInput();
        p2.setFullName("Priya Sharma");
        p2.setAge(28);
        p2.setGender("FEMALE");
        p2.setSeatId(s2.getId());

        CreateBookingRequest createReq = new CreateBookingRequest();
        createReq.setFlightId(flight.getId());
        createReq.setCabinClass("ECONOMY");
        createReq.setContactEmail(demoUser.getEmail());
        createReq.setContactPhone("9876543210");
        createReq.setPassengers(List.of(p1, p2));

        // 1. Failed payment releases seat holds
        var bFail = bookingService.createBooking(createReq, demoUser, "sess-fail");
        SimulatePaymentRequest failPay = new SimulatePaymentRequest();
        failPay.setPaymentMethod("UPI");
        failPay.setOutcome("FAILED");
        bookingService.simulatePayment(bFail.getId(), failPay, demoUser, "sess-fail");

        assertThat(seatRepository.findById(s1.getId()).orElseThrow().getStatus()).isEqualTo("AVAILABLE");
        assertThat(seatRepository.findById(s1.getId()).orElseThrow().getHeldBySession()).isNull();

        // 2. Successful payment marks seats OCCUPIED and persists on passengers & invoice
        var bOk = bookingService.createBooking(createReq, demoUser, "sess-ok");
        SimulatePaymentRequest okPay = new SimulatePaymentRequest();
        okPay.setPaymentMethod("CARD");
        okPay.setOutcome("SUCCESS");
        var confirmed = bookingService.simulatePayment(bOk.getId(), okPay, demoUser, "sess-ok");

        assertThat(confirmed.getBookingStatus()).isEqualTo("CONFIRMED");
        assertThat(confirmed.getSeatChargesTotal()).isEqualByComparingTo(expectedSeatTotal);
        assertThat(confirmed.getPassengers().get(0).getSeatNumber()).isEqualTo(s1.getSeatNumber());
        assertThat(seatRepository.findById(s1.getId()).orElseThrow().getStatus()).isEqualTo("OCCUPIED");

        var invoice = bookingService.getInvoice(bOk.getId(), demoUser, "sess-ok");
        assertThat(invoice.getSeatChargesTotal()).isEqualByComparingTo(expectedSeatTotal);
        assertThat(invoice.getPassengers().get(1).getSeatNumber()).isEqualTo(s2.getSeatNumber());
    }

    @Test
    @WithMockUser(username = "demo@makemytour.com", roles = {"USER"})
    void savedSeatPreferencesPersistedAndHighlighted() throws Exception {
        SeatPreferenceRequest req = new SeatPreferenceRequest();
        req.setPreferredPosition("WINDOW");

        mockMvc.perform(put("/api/seats/preferences")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(req)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.preferredPosition").value("WINDOW"));

        mockMvc.perform(get("/api/seats/flight/" + flight.getId()))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.savedPreference").value("WINDOW"));
    }
}
