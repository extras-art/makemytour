package com.makemytour.flightstatus;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.time.LocalDate;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class AuthAndFlightSearchIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void demoUserAndAdminLoginWorkAndReturnValidJwt() throws Exception {
        // Demo User login
        MvcResult userRes = mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"demo@makemytour.com\",\"password\":\"Demo@123\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.token").isNotEmpty())
            .andExpect(jsonPath("$.user.role").value("ROLE_USER"))
            .andReturn();

        String userToken = objectMapper.readTree(userRes.getResponse().getContentAsString()).get("token").asText();

        // /api/auth/me works with user JWT
        mockMvc.perform(get("/api/auth/me").header("Authorization", "Bearer " + userToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.email").value("demo@makemytour.com"));

        // User cannot call simulator endpoint
        mockMvc.perform(post("/api/flight-status/simulator/AI101/advance")
                .header("Authorization", "Bearer " + userToken))
            .andExpect(status().isForbidden());

        // Demo Admin login
        MvcResult adminRes = mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"admin@makemytour.com\",\"password\":\"Admin@123\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.token").isNotEmpty())
            .andExpect(jsonPath("$.user.role").value("ROLE_ADMIN"))
            .andReturn();

        String adminToken = objectMapper.readTree(adminRes.getResponse().getContentAsString()).get("token").asText();

        // Admin can reset simulator
        mockMvc.perform(post("/api/flight-status/simulator/reset")
                .header("Authorization", "Bearer " + adminToken))
            .andExpect(status().isOk());
    }

    @Test
    void wrongPasswordAndDuplicateRegistrationFailProperly() throws Exception {
        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"demo@makemytour.com\",\"password\":\"WrongPass123\"}"))
            .andExpect(status().isUnauthorized())
            .andExpect(jsonPath("$.message").value("Invalid email or password"));

        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"name\":\"Dup\",\"email\":\"demo@makemytour.com\",\"password\":\"Test@123\"}"))
            .andExpect(status().isConflict());
    }

    @Test
    void flightInventorySearchAndSortingWork() throws Exception {
        String tomorrow = LocalDate.now().plusDays(1).toString();

        // Mumbai -> Delhi returns seeded flights sorted by price
        MvcResult res = mockMvc.perform(get("/api/flights/search")
                .param("origin", "Mumbai")
                .param("destination", "Delhi")
                .param("passengers", "1")
                .param("sortBy", "price"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$", hasSize(greaterThanOrEqualTo(2))))
            .andReturn();

        JsonNode arr = objectMapper.readTree(res.getResponse().getContentAsString());
        assert arr.get(0).get("price").asDouble() <= arr.get(1).get("price").asDouble();

        // Invalid passenger count returns 400
        mockMvc.perform(get("/api/flights/search")
                .param("origin", "Mumbai")
                .param("destination", "Delhi")
                .param("passengers", "12"))
            .andExpect(status().isBadRequest());

        // Airports endpoint returns seeded cities
        mockMvc.perform(get("/api/flights/airports"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$", hasSize(greaterThanOrEqualTo(8))));
    }
}
