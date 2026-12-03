package com.makemytour.review;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.makemytour.hotel.entity.Hotel;
import com.makemytour.hotel.entity.HotelBooking;
import com.makemytour.hotel.repository.HotelBookingRepository;
import com.makemytour.hotel.repository.HotelRepository;
import com.makemytour.review.dto.ReviewDtos.*;
import com.makemytour.review.repository.ReviewRepository;
import com.makemytour.review.service.ReviewService;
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
import java.time.LocalDate;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class ReviewModuleIntegrationTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;
    @Autowired private ReviewRepository reviewRepository;
    @Autowired private ReviewService reviewService;
    @Autowired private HotelRepository hotelRepository;
    @Autowired private HotelBookingRepository hotelBookingRepository;
    @Autowired private UserRepository userRepository;

    private User demoUser;
    private User otherUser;
    private Hotel hotel;

    @BeforeEach
    void setup() {
        demoUser = userRepository.findByEmailIgnoreCase("demo@makemytour.com").orElseThrow();
        otherUser = userRepository.findByEmailIgnoreCase("other.review@makemytour.com")
            .orElseGet(() -> userRepository.save(User.builder()
                .name("Other Reviewer")
                .email("other.review@makemytour.com")
                .passwordHash(demoUser.getPasswordHash())
                .role("ROLE_USER")
                .build()));
        hotel = hotelRepository.findAll().get(0);
    }

    @Test
    void seeded50DemoReviewsPresentAndPubliclyAccessible() throws Exception {
        assertThat(reviewRepository.countBySeededDemoTrue()).isEqualTo(50);

        mockMvc.perform(get("/api/reviews/hotels/" + hotel.getId())
                .param("sort", "helpful"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.summary.totalReviews").isNumber())
            .andExpect(jsonPath("$.content.length()").value(org.hamcrest.Matchers.greaterThanOrEqualTo(1)));
    }

    @Test
    @WithMockUser(username = "demo@makemytour.com", roles = {"USER"})
    void verifiedReviewEligibilityDuplicatePreventionHelpfulReplyReportAndModeration() throws Exception {
        // Unbooked user cannot submit
        CreateReviewRequest req = new CreateReviewRequest();
        req.setTargetType("HOTEL");
        req.setTargetId(hotel.getId());
        req.setRating(5);
        req.setTitle("Great stay");
        req.setComment("Loved the clean rooms and friendly staff during our family trip.");

        mockMvc.perform(post("/api/reviews")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(req)))
            .andExpect(status().isBadRequest());

        // Create completed paid hotel booking for demoUser
        HotelBooking completedBooking = hotelBookingRepository.saveAndFlush(HotelBooking.builder()
            .bookingReference("MMTH-REV-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase())
            .invoiceNumber("INVH-REV-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase())
            .user(demoUser)
            .hotel(hotel)
            .roomType(hotel.getRoomTypes().get(0))
            .checkIn(LocalDate.now().minusDays(4))
            .checkOut(LocalDate.now().minusDays(2))
            .nights(2)
            .roomCount(1)
            .adultCount(2)
            .childCount(0)
            .pricePerNight(new BigDecimal("4000.00"))
            .baseAmount(new BigDecimal("8000.00"))
            .totalAmount(new BigDecimal("9159.00"))
            .contactName(demoUser.getName())
            .contactEmail(demoUser.getEmail())
            .contactPhone("9999999999")
            .cancellationPolicySnapshot("Free cancellation")
            .bookingStatus("CONFIRMED")
            .paymentStatus("SUCCESS")
            .build());

        req.setBookingId(completedBooking.getId());
        var created = reviewService.createReview(req, demoUser);
        assertThat(created.isVerifiedBooking()).isTrue();
        assertThat(created.isSeededDemo()).isFalse();

        // Duplicate review for same booking rejected
        mockMvc.perform(post("/api/reviews")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(req)))
            .andExpect(status().isBadRequest());

        // Cannot vote helpful on own review
        mockMvc.perform(post("/api/reviews/" + created.getId() + "/helpful"))
            .andExpect(status().isBadRequest());

        // Another user can vote helpful, reply, and report
        var afterHelpful = reviewService.markHelpful(created.getId(), otherUser);
        assertThat(afterHelpful.getHelpfulCount()).isEqualTo(1);
        var afterUnmark = reviewService.unmarkHelpful(created.getId(), otherUser);
        assertThat(afterUnmark.getHelpfulCount()).isEqualTo(0);

        ReviewReplyRequest replyReq = new ReviewReplyRequest();
        replyReq.setReplyText("Thanks for the helpful details!");
        var reply = reviewService.addReply(created.getId(), replyReq, otherUser);
        assertThat(reply.getAuthorName()).isEqualTo(otherUser.getName());

        ReportReviewRequest reportReq = new ReportReviewRequest();
        reportReq.setReason("SPAM");
        reportReq.setComments("Checking report flow");
        reviewService.reportReview(created.getId(), reportReq, otherUser);

        // Normal USER cannot access admin review endpoints
        mockMvc.perform(get("/api/admin/reviews"))
            .andExpect(status().isForbidden());

        // Hide & restore via service
        var hidden = reviewService.hideReview(created.getId());
        assertThat(hidden.getStatus()).isEqualTo("HIDDEN");
        var restored = reviewService.restoreReview(created.getId());
        assertThat(restored.getStatus()).isEqualTo("ACTIVE");
    }
}
