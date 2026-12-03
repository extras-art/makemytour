package com.makemytour.review.controller;

import com.makemytour.review.dto.ReviewDtos.*;
import com.makemytour.review.service.ReviewService;
import com.makemytour.user.AuthService;
import com.makemytour.user.User;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;

@RestController
@RequestMapping("/api/reviews")
@RequiredArgsConstructor
public class ReviewController {

    private final ReviewService reviewService;
    private final AuthService authService;

    private User resolveOptionalUser(Authentication auth) {
        if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getPrincipal())) {
            return null;
        }
        return authService.getUserEntityByEmail(auth.getName());
    }

    private User requireUser(Authentication auth) {
        User u = resolveOptionalUser(auth);
        if (u == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }
        return u;
    }

    @GetMapping("/flights/{flightId}")
    public ResponseEntity<ReviewListResponseDto> getFlightReviews(
        @PathVariable Long flightId,
        @RequestParam(required = false) Integer rating,
        @RequestParam(defaultValue = "newest") String sort,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "10") int size,
        Authentication auth
    ) {
        return ResponseEntity.ok(
            reviewService.getReviewsForTarget("FLIGHT", flightId, rating, sort, page, size, resolveOptionalUser(auth))
        );
    }

    @GetMapping("/hotels/{hotelId}")
    public ResponseEntity<ReviewListResponseDto> getHotelReviews(
        @PathVariable Long hotelId,
        @RequestParam(required = false) Integer rating,
        @RequestParam(defaultValue = "newest") String sort,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "10") int size,
        Authentication auth
    ) {
        return ResponseEntity.ok(
            reviewService.getReviewsForTarget("HOTEL", hotelId, rating, sort, page, size, resolveOptionalUser(auth))
        );
    }

    @GetMapping("/{reviewId}")
    public ResponseEntity<ReviewDto> getReview(@PathVariable Long reviewId, Authentication auth) {
        return ResponseEntity.ok(reviewService.getReview(reviewId, resolveOptionalUser(auth)));
    }

    @PostMapping
    public ResponseEntity<ReviewDto> createReview(
        @Valid @RequestBody CreateReviewRequest request, Authentication auth
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(reviewService.createReview(request, requireUser(auth)));
    }

    @PutMapping("/{reviewId}")
    public ResponseEntity<ReviewDto> updateReview(
        @PathVariable Long reviewId,
        @Valid @RequestBody UpdateReviewRequest request,
        Authentication auth
    ) {
        return ResponseEntity.ok(reviewService.updateReview(reviewId, request, requireUser(auth)));
    }

    @DeleteMapping("/{reviewId}")
    public ResponseEntity<Void> deleteReview(@PathVariable Long reviewId, Authentication auth) {
        reviewService.deleteReview(reviewId, requireUser(auth));
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{reviewId}/replies")
    public ResponseEntity<ReviewReplyDto> addReply(
        @PathVariable Long reviewId,
        @Valid @RequestBody ReviewReplyRequest request,
        Authentication auth
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(reviewService.addReply(reviewId, request, requireUser(auth)));
    }

    @PutMapping("/{reviewId}/replies/{replyId}")
    public ResponseEntity<ReviewReplyDto> updateReply(
        @PathVariable Long reviewId,
        @PathVariable Long replyId,
        @Valid @RequestBody ReviewReplyRequest request,
        Authentication auth
    ) {
        return ResponseEntity.ok(reviewService.updateReply(reviewId, replyId, request, requireUser(auth)));
    }

    @DeleteMapping("/{reviewId}/replies/{replyId}")
    public ResponseEntity<Void> deleteReply(
        @PathVariable Long reviewId,
        @PathVariable Long replyId,
        Authentication auth
    ) {
        reviewService.deleteReply(reviewId, replyId, requireUser(auth));
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{reviewId}/helpful")
    public ResponseEntity<ReviewDto> markHelpful(@PathVariable Long reviewId, Authentication auth) {
        return ResponseEntity.ok(reviewService.markHelpful(reviewId, requireUser(auth)));
    }

    @DeleteMapping("/{reviewId}/helpful")
    public ResponseEntity<ReviewDto> unmarkHelpful(@PathVariable Long reviewId, Authentication auth) {
        return ResponseEntity.ok(reviewService.unmarkHelpful(reviewId, requireUser(auth)));
    }

    @PostMapping("/{reviewId}/report")
    public ResponseEntity<Map<String, String>> reportReview(
        @PathVariable Long reviewId,
        @Valid @RequestBody ReportReviewRequest request,
        Authentication auth
    ) {
        reviewService.reportReview(reviewId, request, requireUser(auth));
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(Map.of("message", "Review reported for moderation."));
    }
}
