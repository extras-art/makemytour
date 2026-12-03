package com.makemytour.flightstatus;

import com.makemytour.flightstatus.simulator.FlightSimulatorService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class FlightStatusSecurityIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private FlightSimulatorService flightSimulatorService;

    @BeforeEach
    void resetDemo() {
        flightSimulatorService.resetDemoFlights();
    }

    @Test
    void publicSearchWorksWithoutAuth() throws Exception {
        mockMvc.perform(get("/api/flight-status/search").param("flightNumber", "AI101"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.flightNumber").value("AI101"))
            .andExpect(jsonPath("$.status").value("DELAYED"));
    }

    @Test
    void unknownFlightReturns404() throws Exception {
        mockMvc.perform(get("/api/flight-status/search").param("flightNumber", "INVALID999"))
            .andExpect(status().isNotFound());
    }

    @Test
    void trackedAndNotificationsRequireAuthentication() throws Exception {
        mockMvc.perform(get("/api/flight-status/tracked"))
            .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/flight-status/notifications"))
            .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(username = "demo@makemytour.com", roles = {"USER"})
    void regularUserCannotAccessSimulatorAdmin() throws Exception {
        mockMvc.perform(post("/api/flight-status/simulator/AI101/advance")
                .contentType(MediaType.APPLICATION_JSON))
            .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(username = "admin@makemytour.com", roles = {"ADMIN"})
    void adminCanResetDemoFlights() throws Exception {
        mockMvc.perform(post("/api/flight-status/simulator/reset")
                .contentType(MediaType.APPLICATION_JSON))
            .andExpect(status().isOk());
    }
}
