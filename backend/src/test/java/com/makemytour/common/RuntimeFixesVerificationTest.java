package com.makemytour.common;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.web.context.request.async.AsyncRequestNotUsableException;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.request;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class RuntimeFixesVerificationTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;
    @Autowired private UserDetailsService userDetailsService;
    @Autowired private GlobalExceptionHandler globalExceptionHandler;

    @Test
    void databaseBackedUserDetailsServiceLoadsUserAndAdmin() {
        var user = userDetailsService.loadUserByUsername("demo@makemytour.com");
        assertThat(user.getUsername()).isEqualTo("demo@makemytour.com");
        assertThat(user.getAuthorities()).extracting("authority").contains("ROLE_USER");

        var admin = userDetailsService.loadUserByUsername("admin@makemytour.com");
        assertThat(admin.getUsername()).isEqualTo("admin@makemytour.com");
        assertThat(admin.getAuthorities()).extracting("authority").contains("ROLE_ADMIN");
    }

    @Test
    void userAndAdminLoginJwtProtectedAndSseEndpointsWork() throws Exception {
        String userBody = mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"demo@makemytour.com\",\"password\":\"Demo@123\"}"))
            .andExpect(status().isOk())
            .andReturn().getResponse().getContentAsString();
        String userToken = objectMapper.readTree(userBody).get("token").asText();

        String adminBody = mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"admin@makemytour.com\",\"password\":\"Admin@123\"}"))
            .andExpect(status().isOk())
            .andReturn().getResponse().getContentAsString();
        JsonNode adminJson = objectMapper.readTree(adminBody);
        String adminToken = adminJson.get("token").asText();

        mockMvc.perform(get("/api/bookings/my")
                .header("Authorization", "Bearer " + userToken))
            .andExpect(status().isOk());

        mockMvc.perform(get("/api/admin/refunds")
                .header("Authorization", "Bearer " + userToken))
            .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/admin/refunds")
                .header("Authorization", "Bearer " + adminToken))
            .andExpect(status().isOk());

        mockMvc.perform(get("/api/pricing/events")
                .accept(MediaType.TEXT_EVENT_STREAM))
            .andExpect(status().isOk())
            .andExpect(request().asyncStarted());

        mockMvc.perform(get("/api/refunds/events")
                .header("Authorization", "Bearer " + userToken)
                .accept(MediaType.TEXT_EVENT_STREAM))
            .andExpect(status().isOk())
            .andExpect(request().asyncStarted());
    }

    @Test
    void corsPreflightAllowsVercelOriginsAndRejectsInvalidCredentials() throws Exception {
        String previewOrigin = "https://makemytour-44nf4eo9q-extrasvj123-1227s-projects.vercel.app";
        String prodOrigin = "https://makemytour-one.vercel.app";
        String branchOrigin = "https://makemytour-git-main-extrasvj123-1227s-projects.vercel.app";

        for (String origin : new String[]{previewOrigin, prodOrigin, branchOrigin}) {
            mockMvc.perform(options("/api/auth/login")
                    .header("Origin", origin)
                    .header("Access-Control-Request-Method", "POST")
                    .header("Access-Control-Request-Headers", "Content-Type,Authorization,Origin"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", origin))
                .andExpect(header().string("Access-Control-Allow-Credentials", "true"));

            mockMvc.perform(options("/api/recommendations")
                    .header("Origin", origin)
                    .header("Access-Control-Request-Method", "GET")
                    .header("Access-Control-Request-Headers", "Accept,Origin"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", origin));
        }

        mockMvc.perform(get("/api/recommendations")
                .header("Origin", previewOrigin))
            .andExpect(status().isOk())
            .andExpect(header().string("Access-Control-Allow-Origin", previewOrigin));

        mockMvc.perform(post("/api/auth/login")
                .header("Origin", previewOrigin)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"demo@makemytour.com\",\"password\":\"WrongPassword!\"}"))
            .andExpect(status().isUnauthorized())
            .andExpect(header().string("Access-Control-Allow-Origin", previewOrigin));

        mockMvc.perform(get("/api/bookings/my")
                .header("Origin", previewOrigin))
            .andExpect(status().isForbidden())
            .andExpect(header().string("Access-Control-Allow-Origin", previewOrigin));
    }

    @Test
    void sseExceptionsDoNotSerializeApiErrorResponseWhileRestErrorsKeepJson() {
        MockHttpServletRequest sseReq = new MockHttpServletRequest("GET", "/api/pricing/events");
        sseReq.addHeader("Accept", MediaType.TEXT_EVENT_STREAM_VALUE);
        MockHttpServletResponse sseRes = new MockHttpServletResponse();

        globalExceptionHandler.handleAsyncDisconnect(new AsyncRequestNotUsableException("disconnect"), sseReq);
        assertThat(globalExceptionHandler.handleGeneric(new RuntimeException("boom"), sseReq, sseRes)).isNull();

        MockHttpServletRequest restReq = new MockHttpServletRequest("GET", "/api/bookings/my");
        MockHttpServletResponse restRes = new MockHttpServletResponse();
        var restResponse = globalExceptionHandler.handleGeneric(new RuntimeException("boom"), restReq, restRes);
        assertThat(restResponse).isNotNull();
        assertThat(restResponse.getStatusCode().value()).isEqualTo(500);
        assertThat(restResponse.getBody()).isNotNull();
        assertThat(restResponse.getBody().getMessage()).isEqualTo("An unexpected error occurred");
    }
}
