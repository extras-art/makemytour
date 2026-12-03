package com.makemytour.pricing;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.makemytour.flight.Flight;
import com.makemytour.flight.FlightRepository;
import com.makemytour.pricing.entity.PriceFreeze;
import com.makemytour.pricing.repository.PriceFreezeRepository;
import com.makemytour.pricing.service.DynamicPricingService;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.time.LocalDateTime;

import static org.hamcrest.Matchers.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class Increment2PricingAndBookingIntegrationTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;
    @Autowired private FlightRepository flightRepository;
    @Autowired private DynamicPricingService pricingService;
    @Autowired private PriceFreezeRepository priceFreezeRepository;

    @AfterEach
    void resetPricing() {
        pricingService.resetRules();
    }

    private String loginAndGetToken(String email, String password) throws Exception {
        MvcResult res = mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"" + email + "\",\"password\":\"" + password + "\"}"))
            .andExpect(status().isOk())
            .andReturn();
        return objectMapper.readTree(res.getResponse().getContentAsString()).get("token").asText();
    }

    @Test
    void expandedInventoryHasAtLeast60Flights() {
        assertTrue(flightRepository.count() >= 60, "Expected at least 60 seeded flights");
    }

    @Test
    void dynamicPricingRulesAndAdminAuthorizationWork() throws Exception {
        Flight flight = flightRepository.findByFlightNumberIgnoreCase("6E512").orElseThrow();
        String userToken = loginAndGetToken("demo@makemytour.com", "Demo@123");
        String adminToken = loginAndGetToken("admin@makemytour.com", "Admin@123");

        // Regular user cannot update pricing rules
        mockMvc.perform(put("/api/admin/pricing/rules")
                .header("Authorization", "Bearer " + userToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"forceHolidayMode\":true}"))
            .andExpect(status().isForbidden());

        // Normal breakdown
        MvcResult baseRes = mockMvc.perform(get("/api/pricing/flight/" + flight.getId() + "/breakdown"))
            .andExpect(status().isOk())
            .andReturn();
        double normalFare = objectMapper.readTree(baseRes.getResponse().getContentAsString()).get("currentFare").asDouble();

        // Admin enables Holiday (+20%) + High Demand (+10%)
        mockMvc.perform(put("/api/admin/pricing/rules")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"forceHolidayMode\":true,\"forceHighDemandMode\":true}"))
            .andExpect(status().isOk());

        MvcResult surgeRes = mockMvc.perform(get("/api/pricing/flight/" + flight.getId() + "/breakdown"))
            .andExpect(status().isOk())
            .andReturn();
        double surgeFare = objectMapper.readTree(surgeRes.getResponse().getContentAsString()).get("currentFare").asDouble();
        assertTrue(surgeFare > normalFare, "Surge fare should exceed normal fare");
    }

    @Test
    void priceHistoryReturnsPersistedPointsFor7And14And30Days() throws Exception {
        Flight flight = flightRepository.findByFlightNumberIgnoreCase("6E512").orElseThrow();
        for (int days : new int[]{7, 14, 30}) {
            mockMvc.perform(get("/api/pricing/flight/" + flight.getId() + "/history")
                    .param("days", String.valueOf(days)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.days").value(days))
                .andExpect(jsonPath("$.points", hasSize(greaterThanOrEqualTo(1))));
        }
    }

    @Test
    void priceFreezeLocksFareAgainstRuleChangesAndRejectsExpiredOrUnauthorized() throws Exception {
        Flight flight = flightRepository.findByFlightNumberIgnoreCase("6E512").orElseThrow();
        String userToken = loginAndGetToken("demo@makemytour.com", "Demo@123");
        String adminToken = loginAndGetToken("admin@makemytour.com", "Admin@123");

        // Create 15-min freeze
        MvcResult freezeRes = mockMvc.perform(post("/api/pricing/freeze/" + flight.getId())
                .header("Authorization", "Bearer " + userToken)
                .param("cabinClass", "ECONOMY"))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.active").value(true))
            .andReturn();
        JsonNode freezeJson = objectMapper.readTree(freezeRes.getResponse().getContentAsString());
        String lockCode = freezeJson.get("lockCode").asText();
        double lockedUnitFare = freezeJson.get("lockedUnitFare").asDouble();

        // Admin turns on Holiday mode (+20%)
        mockMvc.perform(put("/api/admin/pricing/rules")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"forceHolidayMode\":true}"))
            .andExpect(status().isOk());

        // Billing preview with lockCode still uses lockedUnitFare
        mockMvc.perform(post("/api/bookings/preview")
                .header("Authorization", "Bearer " + userToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"flightId\":" + flight.getId() + ",\"cabinClass\":\"ECONOMY\",\"passengerCount\":1,\"lockCode\":\"" + lockCode + "\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.priceFreezeApplied").value(true))
            .andExpect(jsonPath("$.currentFareUnit").value(lockedUnitFare));

        // Another user cannot use this lock
        mockMvc.perform(get("/api/pricing/freeze/" + lockCode)
                .header("Authorization", "Bearer " + adminToken))
            .andExpect(status().isForbidden());

        // Expire the lock and verify billing preview rejects it
        PriceFreeze pf = priceFreezeRepository.findByLockCode(lockCode).orElseThrow();
        pf.setExpiresAt(LocalDateTime.now().minusMinutes(1));
        priceFreezeRepository.save(pf);

        mockMvc.perform(post("/api/bookings/preview")
                .header("Authorization", "Bearer " + userToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"flightId\":" + flight.getId() + ",\"cabinClass\":\"ECONOMY\",\"passengerCount\":1,\"lockCode\":\"" + lockCode + "\"}"))
            .andExpect(status().isBadRequest());
    }

    @Test
    void bookingFlowHandlesFailedAndSuccessfulPaymentAndGeneratesInvoice() throws Exception {
        Flight flight = flightRepository.findByFlightNumberIgnoreCase("6E512").orElseThrow();
        int initialSeats = flight.getAvailableSeats();
        String userToken = loginAndGetToken("demo@makemytour.com", "Demo@123");

        String createBody = """
            {
              "flightId": %d,
              "cabinClass": "ECONOMY",
              "couponCode": "FLY500",
              "contactEmail": "demo@makemytour.com",
              "contactPhone": "9876543210",
              "passengers": [{"fullName": "Aarav Sharma", "age": 29, "gender": "MALE"}]
            }
            """.formatted(flight.getId());

        // 1. Create booking & simulate FAILED payment -> seats must NOT decrement
        MvcResult failBooking = mockMvc.perform(post("/api/bookings")
                .header("Authorization", "Bearer " + userToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(createBody))
            .andExpect(status().isCreated())
            .andReturn();
        long failId = objectMapper.readTree(failBooking.getResponse().getContentAsString()).get("id").asLong();

        mockMvc.perform(post("/api/bookings/" + failId + "/payment/simulate")
                .header("Authorization", "Bearer " + userToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"paymentMethod\":\"UPI\",\"outcome\":\"FAILED\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.bookingStatus").value("FAILED"));

        assertEquals(initialSeats, flightRepository.findById(flight.getId()).orElseThrow().getAvailableSeats());

        // 2. Create booking & simulate SUCCESS payment -> seats decrement & invoice available
        MvcResult okBooking = mockMvc.perform(post("/api/bookings")
                .header("Authorization", "Bearer " + userToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(createBody))
            .andExpect(status().isCreated())
            .andReturn();
        long okId = objectMapper.readTree(okBooking.getResponse().getContentAsString()).get("id").asLong();

        mockMvc.perform(post("/api/bookings/" + okId + "/payment/simulate")
                .header("Authorization", "Bearer " + userToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"paymentMethod\":\"CARD\",\"outcome\":\"SUCCESS\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.bookingStatus").value("CONFIRMED"))
            .andExpect(jsonPath("$.paymentStatus").value("SUCCESS"));

        assertEquals(initialSeats - 1, flightRepository.findById(flight.getId()).orElseThrow().getAvailableSeats());

        mockMvc.perform(get("/api/bookings/" + okId + "/invoice")
                .header("Authorization", "Bearer " + userToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.invoiceNumber").isNotEmpty())
            .andExpect(jsonPath("$.couponCode").value("FLY500"))
            .andExpect(jsonPath("$.paymentStatus").value("SUCCESS"));
    }
}
