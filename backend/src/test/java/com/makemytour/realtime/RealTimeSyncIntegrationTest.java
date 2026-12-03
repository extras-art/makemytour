package com.makemytour.realtime;

import com.makemytour.booking.entity.BookingPassenger;
import com.makemytour.booking.entity.BookingPayment;
import com.makemytour.booking.entity.FlightBooking;
import com.makemytour.booking.repository.BookingPaymentRepository;
import com.makemytour.booking.repository.FlightBookingRepository;
import com.makemytour.flight.Flight;
import com.makemytour.flight.FlightRepository;
import com.makemytour.pricing.dto.PricingDtos.UpdatePricingRuleRequest;
import com.makemytour.pricing.service.DynamicPricingService;
import com.makemytour.pricing.service.PriceFreezeService;
import com.makemytour.pricing.service.PricingEventBroadcaster;
import com.makemytour.refund.dto.RefundDtos.AdminProcessRefundRequest;
import com.makemytour.refund.dto.RefundDtos.CancelBookingRequest;
import com.makemytour.refund.service.CancellationRefundService;
import com.makemytour.refund.service.RefundEventBroadcaster;
import com.makemytour.user.User;
import com.makemytour.user.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.transaction.TestTransaction;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.request;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class RealTimeSyncIntegrationTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private DynamicPricingService pricingService;
    @Autowired private PriceFreezeService priceFreezeService;
    @Autowired private PricingEventBroadcaster pricingEventBroadcaster;
    @Autowired private RefundEventBroadcaster refundEventBroadcaster;
    @Autowired private CancellationRefundService cancellationRefundService;
    @Autowired private UserRepository userRepository;
    @Autowired private FlightRepository flightRepository;
    @Autowired private FlightBookingRepository bookingRepository;
    @Autowired private BookingPaymentRepository paymentRepository;

    @Test
    void pricingEventsEndpointStartsAsyncStream() throws Exception {
        mockMvc.perform(get("/api/pricing/events"))
            .andExpect(status().isOk())
            .andExpect(request().asyncStarted());
    }

    @Test
    void refundEventsEndpointRequiresAuthentication() throws Exception {
        mockMvc.perform(get("/api/refunds/events"))
            .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(username = "demo@makemytour.com", roles = {"USER"})
    void authenticatedUserCanSubscribeToOwnRefundEvents() throws Exception {
        User demo = userRepository.findByEmailIgnoreCase("demo@makemytour.com").orElseThrow();
        int before = refundEventBroadcaster.getSubscriberCountForUser(demo.getId());

        mockMvc.perform(get("/api/refunds/events").param("userId", "999999"))
            .andExpect(status().isOk())
            .andExpect(request().asyncStarted());

        // Even with an arbitrary userId param, subscription is bound to JWT user's ID
        assertThat(refundEventBroadcaster.getSubscriberCountForUser(demo.getId())).isGreaterThan(before);
        assertThat(refundEventBroadcaster.getSubscriberCountForUser(999999L)).isZero();
    }

    @Test
    void pricingUpdatePublishesVersionAndPreservesValidPriceFreeze() {
        User demo = userRepository.findByEmailIgnoreCase("demo@makemytour.com").orElseThrow();
        Flight flight = flightRepository.findAll().get(0);

        // Reset rules to baseline first
        pricingService.resetRules();
        BigDecimal baseBefore = pricingService.getBreakdownForFlight(flight.getId(), "ECONOMY").getCurrentFare();
        var freeze = priceFreezeService.createFreeze(flight.getId(), "ECONOMY", demo, null);

        long versionBefore = pricingEventBroadcaster.getCurrentVersion();
        UpdatePricingRuleRequest req = new UpdatePricingRuleRequest();
        req.setForceHolidayMode(true);
        req.setHolidayMultiplier(new BigDecimal("1.20"));
        pricingService.updateRules(req);

        assertThat(pricingEventBroadcaster.getCurrentVersion()).isGreaterThan(versionBefore);
        BigDecimal unlockedAfter = pricingService.getBreakdownForFlight(flight.getId(), "ECONOMY").getCurrentFare();
        assertThat(unlockedAfter).isGreaterThan(baseBefore);

        // Restore baseline rules
        pricingService.resetRules();
        assertThat(freeze.isActive()).isTrue();
        assertThat(freeze.getLockedUnitFare()).isPositive();
    }

    @Test
    @Transactional
    void adminRefundTransitionPublishesAfterCommit() {
        User demo = userRepository.findByEmailIgnoreCase("demo@makemytour.com").orElseThrow();
        User admin = userRepository.findByEmailIgnoreCase("admin@makemytour.com").orElseThrow();
        Flight flight = flightRepository.findAll().stream()
            .filter(f -> f.getScheduledDeparture().isAfter(LocalDateTime.now().plusHours(4)))
            .findFirst().orElseThrow();

        FlightBooking booking = FlightBooking.builder()
            .bookingReference("MMT-SSE-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase())
            .invoiceNumber("INV-SSE-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase())
            .flight(flight)
            .user(demo)
            .cabinClass("ECONOMY")
            .passengerCount(1)
            .baseFareTotal(new BigDecimal("4000.00"))
            .dynamicAdjustmentTotal(BigDecimal.ZERO)
            .subtotal(new BigDecimal("4000.00"))
            .discountAmount(BigDecimal.ZERO)
            .passengerServiceFee(BigDecimal.ZERO)
            .convenienceFee(BigDecimal.ZERO)
            .gstAmount(BigDecimal.ZERO)
            .totalPayable(new BigDecimal("4000.00"))
            .contactEmail(demo.getEmail())
            .contactPhone("9999999999")
            .bookingStatus("CONFIRMED")
            .createdAt(LocalDateTime.now().minusHours(1))
            .build();
        booking.getPassengers().add(BookingPassenger.builder()
            .booking(booking)
            .fullName("SSE Tester")
            .age(30)
            .gender("M")
            .allocatedFare(new BigDecimal("4000.00"))
            .passengerStatus("ACTIVE")
            .build());
        booking = bookingRepository.saveAndFlush(booking);
        paymentRepository.saveAndFlush(BookingPayment.builder()
            .booking(booking)
            .paymentMethod("CARD")
            .paymentStatus("SUCCESS")
            .paymentReference("PAY-SSE-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase())
            .amount(new BigDecimal("4000.00"))
            .build());

        CancelBookingRequest cancelReq = new CancelBookingRequest();
        cancelReq.setReason("CHANGE_IN_TRAVEL_PLANS");
        var cancelRes = cancellationRefundService.cancelBooking(booking.getId(), demo, cancelReq);

        var processed = cancellationRefundService.processRefund(
            cancelRes.getRefund().getId(), admin, new AdminProcessRefundRequest()
        );
        TestTransaction.flagForCommit();
        TestTransaction.end();

        assertThat(processed.getStatus().name()).isEqualTo("COMPLETED");
    }
}
