package com.makemytour.recommendation;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class RecommendationIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void publicRecommendationsReturnHotelsDestinationsAndFlights() throws Exception {
        mockMvc.perform(get("/api/recommendations"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.hotels.length()", greaterThanOrEqualTo(6)))
            .andExpect(jsonPath("$.hotels[0].reason", not(emptyOrNullString())))
            .andExpect(jsonPath("$.destinations.length()", equalTo(8)))
            .andExpect(jsonPath("$.destinations[0].reason", not(emptyOrNullString())))
            .andExpect(jsonPath("$.flights.length()", greaterThanOrEqualTo(6)))
            .andExpect(jsonPath("$.flights[0].fare", greaterThan(0.0)))
            .andExpect(jsonPath("$.flights[0].reason").doesNotExist());
    }

    @Test
    @WithMockUser(username = "demo@makemytour.com", roles = {"USER"})
    void authenticatedUserGetsSameGeneralRecommendations() throws Exception {
        mockMvc.perform(get("/api/recommendations"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.hotels.length()", greaterThanOrEqualTo(6)))
            .andExpect(jsonPath("$.destinations.length()", equalTo(8)))
            .andExpect(jsonPath("$.flights.length()", greaterThanOrEqualTo(6)));
    }
}
