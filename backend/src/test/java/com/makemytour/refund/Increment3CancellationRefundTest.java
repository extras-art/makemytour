package com.makemytour.refund;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.makemytour.booking.entity.BookingPassenger;
import com.makemytour.booking.entity.BookingPayment;
import com.makemytour.booking.entity.FlightBooking;
import com.makemytour.booking.repository.BookingPaymentRepository;
import com.makemytour.booking.repository.FlightBookingRepository;
import com.makemytour.flight.Flight;
import com.makemytour.flight.FlightRepository;
import com.makemytour.refund.dto.RefundDtos.*;
import com.makemytour.refund.entity.RefundPolicy;
import com.makemytour.refund.enums.RefundStatusEnum;
import com.makemytour.refund.repository.RefundPolicyRepository;
import com.makemytour.refund.service.CancellationRefundService;
import com.makemytour.refund.service.RefundPolicyService;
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
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class Increment3CancellationRefundTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;
    @Autowired private UserRepository userRepository;
    @Autowired private FlightRepository flightRepository;
    @Autowired private FlightBookingRepository bookingRepository;
    @Autowired private BookingPaymentRepository paymentRepository;
    @Autowired private RefundPolicyRepository policyRepository;
    @Autowired private RefundPolicyService refundPolicyService;
    @Autowired private CancellationRefundService cancellationRefundService;

    private User demoUser;
    private User otherUser;
    private User adminUser;
    private Flight futureFlight;

    @BeforeEach
    void setup() {
        demoUser = userRepository.findByEmailIgnoreCase("demo@makemytour.com").orElseThrow();
        adminUser = userRepository.findByEmailIgnoreCase("admin@makemytour.com").orElseThrow();
        otherUser = userRepository.findByEmailIgnoreCase("other.refund@makemytour.com")
            .orElseGet(() -> userRepository.save(User.builder()
                .name("Other User")
                .email("other.refund@makemytour.com")
                .passwordHash(demoUser.getPasswordHash())
                .role("ROLE_USER")
                .build()));

        futureFlight = flightRepository.findAll().stream()
            .filter(f -> f.getScheduledDeparture().isAfter(LocalDateTime.now().plusHours(4)))
            .findFirst()
            .orElseGet(() -> {
                Flight f = flightRepository.findAll().get(0);
                f.setScheduledDeparture(LocalDateTime.now().plusDays(5));
                return flightRepository.save(f);
            });
    }

    private FlightBooking createBooking(User owner, String bookingStatus, String paymentStatus,
                                        LocalDateTime createdAt, BigDecimal totalPayable, int paxCount) {
        FlightBooking booking = FlightBooking.builder()
            .bookingReference("MMT-TEST-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase())
            .invoiceNumber("INV-TEST-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase())
            .flight(futureFlight)
            .user(owner)
            .cabinClass("ECONOMY")
            .passengerCount(paxCount)
            .baseFareTotal(totalPayable)
            .dynamicAdjustmentTotal(BigDecimal.ZERO)
            .subtotal(totalPayable)
            .discountAmount(BigDecimal.ZERO)
            .passengerServiceFee(BigDecimal.ZERO)
            .convenienceFee(BigDecimal.ZERO)
            .gstAmount(BigDecimal.ZERO)
            .totalPayable(totalPayable)
            .contactEmail(owner.getEmail())
            .contactPhone("9999999999")
            .bookingStatus(bookingStatus)
            .createdAt(createdAt)
            .build();

        BigDecimal perPax = totalPayable.divide(BigDecimal.valueOf(paxCount), 2, java.math.RoundingMode.HALF_UP);
        for (int i = 0; i < paxCount; i++) {
            booking.getPassengers().add(BookingPassenger.builder()
                .booking(booking)
                .fullName("Passenger " + (i + 1))
                .age(28 + i)
                .gender("M")
                .allocatedFare(perPax)
                .passengerStatus("ACTIVE")
                .build());
        }
        booking = bookingRepository.saveAndFlush(booking);

        paymentRepository.saveAndFlush(BookingPayment.builder()
            .booking(booking)
            .paymentMethod("CARD")
            .paymentStatus(paymentStatus)
            .paymentReference("PAY-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase())
            .amount(totalPayable)
            .build());

        return booking;
    }

    @Test
    void policy24HourBoundaryAndRounding() {
        LocalDateTime now = LocalDateTime.now();

        // Within 24h (10h ago) -> 50%
        FlightBooking bWithin = FlightBooking.builder().createdAt(now.minusHours(10)).build();
        var resWithin = refundPolicyService.calculateRefund(
            bWithin, new BigDecimal("1000.01"), now
        );
        assertThat(resWithin.refundPercentage()).isEqualByComparingTo("50.00");
        assertThat(resWithin.refundAmount()).isEqualByComparingTo("500.01");

        // Exact 24h boundary -> 50%
        FlightBooking bExact = FlightBooking.builder().createdAt(now.minusHours(24)).build();
        var resExact = refundPolicyService.calculateRefund(
            bExact, new BigDecimal("1000.00"), now
        );
        assertThat(resExact.refundPercentage()).isEqualByComparingTo("50.00");
        assertThat(resExact.refundAmount()).isEqualByComparingTo("500.00");

        // Over 24h (25h ago) -> 25%
        FlightBooking bOver = FlightBooking.builder().createdAt(now.minusHours(25)).build();
        var resOver = refundPolicyService.calculateRefund(
            bOver, new BigDecimal("1000.00"), now
        );
        assertThat(resOver.refundPercentage()).isEqualByComparingTo("25.00");
        assertThat(resOver.refundAmount()).isEqualByComparingTo("250.00");
    }

    @Test
    @WithMockUser(username = "demo@makemytour.com", roles = {"USER"})
    void fullAndPartialCancellationAndDuplicatePrevention() throws Exception {
        FlightBooking booking = createBooking(
            demoUser, "CONFIRMED", "SUCCESS", LocalDateTime.now().minusHours(2),
            new BigDecimal("10000.00"), 2
        );
        Long pax1Id = booking.getPassengers().get(0).getId();

        // Partial cancel 1 passenger
        CancelBookingRequest partialReq = new CancelBookingRequest();
        partialReq.setReason("CHANGE_IN_TRAVEL_PLANS");
        partialReq.setComments("One traveller cannot make it");
        partialReq.setPassengerIds(List.of(pax1Id));

        mockMvc.perform(post("/api/bookings/" + booking.getId() + "/cancel")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(partialReq)))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.cancellationScope").value("PARTIAL"))
            .andExpect(jsonPath("$.calculatedRefundAmount").value(2500.00))
            .andExpect(jsonPath("$.refund.status").value("PENDING"));

        // Duplicate cancel of same passenger should fail with 400
        mockMvc.perform(post("/api/bookings/" + booking.getId() + "/cancel")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(partialReq)))
            .andExpect(status().isBadRequest());

        // Cancel remaining active passenger (omitting passengerIds cancels remaining active)
        CancelBookingRequest restReq = new CancelBookingRequest();
        restReq.setReason("FLIGHT_SCHEDULE_NOT_SUITABLE");

        mockMvc.perform(post("/api/bookings/" + booking.getId() + "/cancel")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(restReq)))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.calculatedRefundAmount").value(2500.00));

        // Booking is now CANCELLED; another cancel fails
        mockMvc.perform(post("/api/bookings/" + booking.getId() + "/cancel")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(restReq)))
            .andExpect(status().isBadRequest());
    }

    @Test
    @WithMockUser(username = "demo@makemytour.com", roles = {"USER"})
    void validationAndFailedPaymentRejection() throws Exception {
        FlightBooking unpaid = createBooking(
            demoUser, "PAYMENT_FAILED", "FAILED", LocalDateTime.now().minusHours(1),
            new BigDecimal("5000.00"), 1
        );

        CancelBookingRequest blankReason = new CancelBookingRequest();
        blankReason.setReason("");

        mockMvc.perform(post("/api/bookings/" + unpaid.getId() + "/cancel")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(blankReason)))
            .andExpect(status().isBadRequest());

        CancelBookingRequest validReq = new CancelBookingRequest();
        validReq.setReason("DUPLICATE_BOOKING");

        mockMvc.perform(post("/api/bookings/" + unpaid.getId() + "/cancel")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(validReq)))
            .andExpect(status().isBadRequest());
    }

    @Test
    @WithMockUser(username = "demo@makemytour.com", roles = {"USER"})
    void ownershipAndRoleAuthorizationEnforced() throws Exception {
        FlightBooking otherBooking = createBooking(
            otherUser, "CONFIRMED", "SUCCESS", LocalDateTime.now().minusHours(1),
            new BigDecimal("4000.00"), 1
        );

        CancelBookingRequest req = new CancelBookingRequest();
        req.setReason("OTHER");

        // Demo user cannot cancel otherUser's booking
        mockMvc.perform(post("/api/bookings/" + otherBooking.getId() + "/cancel")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(req)))
            .andExpect(status().isForbidden());

        // Normal USER cannot access admin refunds
        mockMvc.perform(get("/api/admin/refunds"))
            .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(username = "admin@makemytour.com", roles = {"ADMIN"})
    void adminLifecycleRetryAndPolicyVersionPreservation() throws Exception {
        FlightBooking booking = createBooking(
            demoUser, "CONFIRMED", "SUCCESS", LocalDateTime.now().minusHours(1),
            new BigDecimal("8000.00"), 1
        );

        CancelBookingRequest cancelReq = new CancelBookingRequest();
        cancelReq.setReason("MEDICAL_REASONS");
        CancellationResponseDto cancelled = cancellationRefundService.cancelBooking(
            booking.getId(), demoUser, cancelReq
        );
        Long refundId = cancelled.getRefund().getId();
        assertThat(cancelled.getCalculatedRefundAmount()).isEqualByComparingTo("4000.00");

        // Create & activate policy v2 (80% within 24h)
        CreateTierRequest t1 = new CreateTierRequest();
        t1.setMinBookingAgeHours(0);
        t1.setMaxBookingAgeHours(24);
        t1.setRefundPercentage(new BigDecimal("80.00"));
        CreateTierRequest t2 = new CreateTierRequest();
        t2.setMinBookingAgeHours(24);
        t2.setMaxBookingAgeHours(null);
        t2.setRefundPercentage(new BigDecimal("40.00"));

        CreateRefundPolicyRequest polReq = new CreateRefundPolicyRequest();
        polReq.setPolicyName("Promo Flexible Policy");
        polReq.setTiers(List.of(t1, t2));
        polReq.setActivateImmediately(true);

        mockMvc.perform(post("/api/admin/refund-policies")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(polReq)))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.enabled").value(true));

        // Earlier refund preserves its original amount (4000.00)
        var earlierRefund = cancellationRefundService.getAdminRefundDetail(refundId);
        assertThat(earlierRefund.getAmount()).isEqualByComparingTo("4000.00");

        // Process with simulated failure: PENDING -> PROCESSING -> FAILED, then retry -> COMPLETED
        AdminProcessRefundRequest ok = new AdminProcessRefundRequest();
        AdminProcessRefundRequest fail = new AdminProcessRefundRequest();
        fail.setSimulateFailure(true);
        fail.setFailureReason("Bank gateway timeout");

        var rFail = cancellationRefundService.processRefund(refundId, adminUser, fail);
        assertThat(rFail.getStatus()).isEqualTo(RefundStatusEnum.FAILED);

        var rRetry = cancellationRefundService.retryRefund(refundId, adminUser, ok);
        assertThat(rRetry.getStatus()).isEqualTo(RefundStatusEnum.COMPLETED);

        mockMvc.perform(get("/api/admin/refunds/" + refundId + "/history"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.length()").value(6));
    }
}
