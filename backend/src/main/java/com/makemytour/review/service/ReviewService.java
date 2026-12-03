package com.makemytour.review.service;

import com.makemytour.booking.entity.BookingPayment;
import com.makemytour.booking.entity.FlightBooking;
import com.makemytour.booking.repository.BookingPaymentRepository;
import com.makemytour.booking.repository.FlightBookingRepository;
import com.makemytour.common.BadRequestException;
import com.makemytour.common.ResourceNotFoundException;
import com.makemytour.flight.Flight;
import com.makemytour.flight.FlightRepository;
import com.makemytour.flightstatus.enums.FlightStatusEnum;
import com.makemytour.hotel.entity.Hotel;
import com.makemytour.hotel.entity.HotelBooking;
import com.makemytour.hotel.repository.HotelBookingRepository;
import com.makemytour.hotel.repository.HotelRepository;
import com.makemytour.review.dto.ReviewDtos.*;
import com.makemytour.review.entity.Review;
import com.makemytour.review.entity.ReviewHelpfulVote;
import com.makemytour.review.entity.ReviewReply;
import com.makemytour.review.entity.ReviewReport;
import com.makemytour.review.repository.ReviewHelpfulVoteRepository;
import com.makemytour.review.repository.ReviewReplyRepository;
import com.makemytour.review.repository.ReviewReportRepository;
import com.makemytour.review.repository.ReviewRepository;
import com.makemytour.user.User;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

@Service
@RequiredArgsConstructor
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final ReviewReplyRepository replyRepository;
    private final ReviewHelpfulVoteRepository helpfulVoteRepository;
    private final ReviewReportRepository reportRepository;
    private final FlightRepository flightRepository;
    private final HotelRepository hotelRepository;
    private final FlightBookingRepository flightBookingRepository;
    private final BookingPaymentRepository flightPaymentRepository;
    private final HotelBookingRepository hotelBookingRepository;

    private static final Set<String> VALID_REPORT_REASONS = Set.of(
        "INAPPROPRIATE_CONTENT", "SPAM", "FAKE_OR_MISLEADING", "OFFENSIVE_LANGUAGE", "OTHER"
    );

    @Transactional(readOnly = true)
    public ReviewListResponseDto getReviewsForTarget(
        String rawType, Long targetId, Integer ratingFilter, String sortBy, int page, int size, User currentUser
    ) {
        String targetType = normalizeTargetType(rawType);
        if (ratingFilter != null && (ratingFilter < 1 || ratingFilter > 5)) {
            throw new BadRequestException("Rating filter must be between 1 and 5.");
        }

        List<Review> allActive;
        Page<Review> paged;
        Pageable pageable = PageRequest.of(Math.max(0, page), Math.min(Math.max(1, size), 50), resolveSort(sortBy));

        if ("FLIGHT".equals(targetType)) {
            if (!flightRepository.existsById(targetId)) {
                throw new ResourceNotFoundException("Flight not found: " + targetId);
            }
            allActive = reviewRepository.findByTargetTypeAndFlightIdAndStatus("FLIGHT", targetId, "ACTIVE");
            paged = reviewRepository.findActiveFlightReviews(targetId, ratingFilter, pageable);
        } else {
            if (!hotelRepository.existsById(targetId)) {
                throw new ResourceNotFoundException("Hotel not found: " + targetId);
            }
            allActive = reviewRepository.findByTargetTypeAndHotelIdAndStatus("HOTEL", targetId, "ACTIVE");
            paged = reviewRepository.findActiveHotelReviews(targetId, ratingFilter, pageable);
        }

        RatingSummaryDto summary = buildSummary(allActive);
        boolean canReview = false;
        String eligibilityMsg = currentUser == null
            ? "Sign in with an eligible completed booking to write a verified review."
            : checkEligibilityMessage(targetType, targetId, currentUser);

        if (currentUser != null && eligibilityMsg == null) {
            canReview = true;
            eligibilityMsg = "You have an eligible completed booking and can submit a verified review.";
        }

        List<Review> pageContent = paged.getContent();
        Set<Long> votedIds = (currentUser != null && !pageContent.isEmpty())
            ? new HashSet<>(helpfulVoteRepository.findVotedReviewIds(
                pageContent.stream().map(Review::getId).toList(), currentUser.getId()))
            : Set.of();

        return ReviewListResponseDto.builder()
            .summary(summary)
            .content(pageContent.stream().map(r -> toDto(r, currentUser, false, votedIds, Map.of())).toList())
            .page(paged.getNumber())
            .size(paged.getSize())
            .totalElements(paged.getTotalElements())
            .totalPages(paged.getTotalPages())
            .canUserReview(canReview)
            .eligibilityMessage(eligibilityMsg)
            .build();
    }

    @Transactional(readOnly = true)
    public ReviewDto getReview(Long reviewId, User currentUser) {
        Review r = reviewRepository.findById(reviewId)
            .orElseThrow(() -> new ResourceNotFoundException("Review not found: " + reviewId));
        if (!"ACTIVE".equals(r.getStatus()) && (currentUser == null || !"ROLE_ADMIN".equals(currentUser.getRole()))) {
            throw new ResourceNotFoundException("Review not found: " + reviewId);
        }
        return toDto(r, currentUser, false);
    }

    @Transactional
    public ReviewDto createReview(CreateReviewRequest req, User user) {
        String targetType = normalizeTargetType(req.getTargetType());
        String comment = req.getComment() != null ? req.getComment().trim() : "";
        if (comment.length() < 20 || comment.length() > 1000) {
            throw new BadRequestException("Review must be between 20 and 1000 characters.");
        }

        Review.ReviewBuilder builder = Review.builder()
            .targetType(targetType)
            .user(user)
            .authorName(user.getName())
            .rating(req.getRating())
            .title(req.getTitle() != null && !req.getTitle().isBlank() ? req.getTitle().trim() : null)
            .comment(comment)
            .verifiedBooking(true)
            .seededDemo(false)
            .helpfulCount(0)
            .status("ACTIVE");

        if ("FLIGHT".equals(targetType)) {
            Flight flight = flightRepository.findById(req.getTargetId())
                .orElseThrow(() -> new ResourceNotFoundException("Flight not found: " + req.getTargetId()));
            FlightBooking booking = resolveEligibleFlightBooking(flight.getId(), req.getBookingId(), user);
            builder.flight(flight).flightBooking(booking);
        } else {
            Hotel hotel = hotelRepository.findById(req.getTargetId())
                .orElseThrow(() -> new ResourceNotFoundException("Hotel not found: " + req.getTargetId()));
            HotelBooking booking = resolveEligibleHotelBooking(hotel.getId(), req.getBookingId(), user);
            builder.hotel(hotel).hotelBooking(booking);
        }

        Review saved = reviewRepository.save(builder.build());
        return toDto(saved, user, false);
    }

    @Transactional
    public ReviewDto updateReview(Long reviewId, UpdateReviewRequest req, User user) {
        Review review = reviewRepository.findById(reviewId)
            .orElseThrow(() -> new ResourceNotFoundException("Review not found: " + reviewId));
        verifyReviewOwner(review, user);
        if ("REMOVED".equals(review.getStatus())) {
            throw new BadRequestException("Removed reviews cannot be edited.");
        }
        String comment = req.getComment() != null ? req.getComment().trim() : "";
        if (comment.length() < 20 || comment.length() > 1000) {
            throw new BadRequestException("Review must be between 20 and 1000 characters.");
        }
        review.setRating(req.getRating());
        review.setTitle(req.getTitle() != null && !req.getTitle().isBlank() ? req.getTitle().trim() : null);
        review.setComment(comment);
        return toDto(reviewRepository.save(review), user, false);
    }

    @Transactional
    public void deleteReview(Long reviewId, User user) {
        Review review = reviewRepository.findById(reviewId)
            .orElseThrow(() -> new ResourceNotFoundException("Review not found: " + reviewId));
        verifyReviewOwner(review, user);
        reviewRepository.delete(review);
    }

    @Transactional
    public ReviewReplyDto addReply(Long reviewId, ReviewReplyRequest req, User user) {
        Review review = reviewRepository.findById(reviewId)
            .filter(r -> "ACTIVE".equals(r.getStatus()))
            .orElseThrow(() -> new ResourceNotFoundException("Active review not found: " + reviewId));
        String text = req.getReplyText() != null ? req.getReplyText().trim() : "";
        if (text.isEmpty() || text.length() > 500) {
            throw new BadRequestException("Reply must be between 1 and 500 characters.");
        }
        ReviewReply reply = replyRepository.save(ReviewReply.builder()
            .review(review)
            .user(user)
            .authorName(user.getName())
            .replyText(text)
            .seededDemo(false)
            .build());
        return toReplyDto(reply, user);
    }

    @Transactional
    public ReviewReplyDto updateReply(Long reviewId, Long replyId, ReviewReplyRequest req, User user) {
        ReviewReply reply = replyRepository.findById(replyId)
            .filter(r -> r.getReview().getId().equals(reviewId))
            .orElseThrow(() -> new ResourceNotFoundException("Reply not found: " + replyId));
        if (reply.getUser() == null || !reply.getUser().getId().equals(user.getId())) {
            throw new AccessDeniedException("Only the reply author can edit this reply.");
        }
        String text = req.getReplyText() != null ? req.getReplyText().trim() : "";
        if (text.isEmpty() || text.length() > 500) {
            throw new BadRequestException("Reply must be between 1 and 500 characters.");
        }
        reply.setReplyText(text);
        return toReplyDto(replyRepository.save(reply), user);
    }

    @Transactional
    public void deleteReply(Long reviewId, Long replyId, User user) {
        ReviewReply reply = replyRepository.findById(replyId)
            .filter(r -> r.getReview().getId().equals(reviewId))
            .orElseThrow(() -> new ResourceNotFoundException("Reply not found: " + replyId));
        if (reply.getUser() == null || !reply.getUser().getId().equals(user.getId())) {
            throw new AccessDeniedException("Only the reply author can delete this reply.");
        }
        replyRepository.delete(reply);
    }

    @Transactional
    public ReviewDto markHelpful(Long reviewId, User user) {
        Review review = reviewRepository.findById(reviewId)
            .filter(r -> "ACTIVE".equals(r.getStatus()))
            .orElseThrow(() -> new ResourceNotFoundException("Review not found: " + reviewId));
        if (review.getUser() != null && review.getUser().getId().equals(user.getId())) {
            throw new BadRequestException("You cannot mark your own review as helpful.");
        }
        if (!helpfulVoteRepository.existsByReviewIdAndUserId(reviewId, user.getId())) {
            helpfulVoteRepository.save(ReviewHelpfulVote.builder().review(review).user(user).build());
            review.setHelpfulCount(review.getHelpfulCount() + 1);
            review = reviewRepository.save(review);
        }
        return toDto(review, user, false);
    }

    @Transactional
    public ReviewDto unmarkHelpful(Long reviewId, User user) {
        Review review = reviewRepository.findById(reviewId)
            .filter(r -> "ACTIVE".equals(r.getStatus()))
            .orElseThrow(() -> new ResourceNotFoundException("Review not found: " + reviewId));
        helpfulVoteRepository.findByReviewIdAndUserId(reviewId, user.getId()).ifPresent(vote -> {
            helpfulVoteRepository.delete(vote);
            review.setHelpfulCount(Math.max(0, review.getHelpfulCount() - 1));
            reviewRepository.save(review);
        });
        return toDto(review, user, false);
    }

    @Transactional
    public void reportReview(Long reviewId, ReportReviewRequest req, User user) {
        Review review = reviewRepository.findById(reviewId)
            .orElseThrow(() -> new ResourceNotFoundException("Review not found: " + reviewId));
        String reason = req.getReason() != null ? req.getReason().trim().toUpperCase() : "";
        if (!VALID_REPORT_REASONS.contains(reason)) {
            throw new BadRequestException("Invalid report reason.");
        }
        if (reportRepository.existsByReviewIdAndReporterUserId(reviewId, user.getId())) {
            throw new BadRequestException("You have already reported this review.");
        }
        reportRepository.save(ReviewReport.builder()
            .review(review)
            .reporterUser(user)
            .reason(reason)
            .comments(req.getComments() != null ? req.getComments().trim() : null)
            .build());
    }

    // -------------------- ADMIN MODERATION --------------------

    @Transactional(readOnly = true)
    public Page<ReviewDto> searchAdminReviews(String status, int page, int size) {
        Pageable pageable = PageRequest.of(Math.max(0, page), Math.min(Math.max(1, size), 50));
        Page<Review> paged = reviewRepository.findForAdminModeration(status, pageable);
        List<Long> ids = paged.getContent().stream().map(Review::getId).toList();
        Map<Long, Long> reportCounts = new HashMap<>();
        if (!ids.isEmpty()) {
            for (Object[] row : reportRepository.countReportsByReviewIds(ids)) {
                reportCounts.put((Long) row[0], (Long) row[1]);
            }
        }
        return paged.map(r -> toDto(r, null, true, Set.of(), reportCounts));
    }

    @Transactional
    public ReviewDto hideReview(Long reviewId) {
        Review review = reviewRepository.findById(reviewId)
            .orElseThrow(() -> new ResourceNotFoundException("Review not found: " + reviewId));
        review.setStatus("HIDDEN");
        return toDto(reviewRepository.save(review), null, true);
    }

    @Transactional
    public ReviewDto restoreReview(Long reviewId) {
        Review review = reviewRepository.findById(reviewId)
            .orElseThrow(() -> new ResourceNotFoundException("Review not found: " + reviewId));
        review.setStatus("ACTIVE");
        return toDto(reviewRepository.save(review), null, true);
    }

    @Transactional
    public void deleteReviewByAdmin(Long reviewId) {
        Review review = reviewRepository.findById(reviewId)
            .orElseThrow(() -> new ResourceNotFoundException("Review not found: " + reviewId));
        review.setStatus("REMOVED");
        reviewRepository.save(review);
    }

    @Transactional(readOnly = true)
    public List<ReviewReportDto> getReportsForReview(Long reviewId) {
        if (!reviewRepository.existsById(reviewId)) {
            throw new ResourceNotFoundException("Review not found: " + reviewId);
        }
        return reportRepository.findByReviewIdOrderByCreatedAtDesc(reviewId).stream()
            .map(rep -> ReviewReportDto.builder()
                .id(rep.getId())
                .reviewId(reviewId)
                .reporterName(rep.getReporterUser().getName())
                .reason(rep.getReason())
                .comments(rep.getComments())
                .createdAt(rep.getCreatedAt())
                .build())
            .toList();
    }

    // -------------------- HELPERS --------------------

    private String normalizeTargetType(String raw) {
        if (raw == null) throw new BadRequestException("Target type is required.");
        String up = raw.trim().toUpperCase();
        if (!"FLIGHT".equals(up) && !"HOTEL".equals(up)) {
            throw new BadRequestException("Target type must be FLIGHT or HOTEL.");
        }
        return up;
    }

    private Sort resolveSort(String sortBy) {
        String key = sortBy != null ? sortBy.trim().toLowerCase() : "newest";
        return switch (key) {
            case "helpful" -> Sort.by(Sort.Direction.DESC, "helpfulCount", "createdAt");
            case "highest" -> Sort.by(Sort.Direction.DESC, "rating", "createdAt");
            case "lowest" -> Sort.by(Sort.Direction.ASC, "rating").and(Sort.by(Sort.Direction.DESC, "createdAt"));
            default -> Sort.by(Sort.Direction.DESC, "createdAt");
        };
    }

    private void verifyReviewOwner(Review review, User user) {
        if (review.getUser() == null || !review.getUser().getId().equals(user.getId())) {
            throw new AccessDeniedException("Only the review author can modify or delete this review.");
        }
    }

    private String checkEligibilityMessage(String targetType, Long targetId, User user) {
        try {
            if ("FLIGHT".equals(targetType)) {
                resolveEligibleFlightBooking(targetId, null, user);
            } else {
                resolveEligibleHotelBooking(targetId, null, user);
            }
            return null;
        } catch (BadRequestException | AccessDeniedException ex) {
            return ex.getMessage();
        }
    }

    private FlightBooking resolveEligibleFlightBooking(Long flightId, Long bookingId, User user) {
        if (bookingId != null) {
            FlightBooking b = flightBookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Flight booking not found: " + bookingId));
            if (b.getUser() == null || !b.getUser().getId().equals(user.getId())) {
                throw new AccessDeniedException("You cannot review someone else's booking.");
            }
            if (!b.getFlight().getId().equals(flightId)) {
                throw new BadRequestException("Booking does not match this flight.");
            }
            if (!isFlightBookingEligible(b)) {
                throw new BadRequestException("Flight reviews are eligible only after successful payment and flight departure.");
            }
            if (reviewRepository.existsByFlightBookingId(b.getId())) {
                throw new BadRequestException("You have already reviewed this flight booking.");
            }
            return b;
        }

        List<FlightBooking> bookings = flightBookingRepository.findByUserIdOrderByCreatedAtDesc(user.getId()).stream()
            .filter(b -> b.getFlight().getId().equals(flightId))
            .toList();
        if (bookings.isEmpty()) {
            throw new BadRequestException("Only travellers with a completed, paid booking for this flight can submit a verified review.");
        }
        return bookings.stream()
            .filter(this::isFlightBookingEligible)
            .filter(b -> !reviewRepository.existsByFlightBookingId(b.getId()))
            .findFirst()
            .orElseThrow(() -> new BadRequestException("You have no remaining completed, unreviewed booking for this flight."));
    }

    private boolean isFlightBookingEligible(FlightBooking b) {
        if (!"CONFIRMED".equals(b.getBookingStatus())) return false;
        Optional<BookingPayment> pay = flightPaymentRepository.findTopByBookingIdOrderByPaidAtDesc(b.getId());
        if (pay.isEmpty() || !"SUCCESS".equals(pay.get().getPaymentStatus())) return false;
        Flight f = b.getFlight();
        return f.getCurrentStatus() == FlightStatusEnum.LANDED
            || f.getCurrentStatus() == FlightStatusEnum.DEPARTED
            || f.getCurrentStatus() == FlightStatusEnum.IN_AIR
            || (f.getScheduledDeparture() != null && !f.getScheduledDeparture().isAfter(LocalDateTime.now()));
    }

    private HotelBooking resolveEligibleHotelBooking(Long hotelId, Long bookingId, User user) {
        if (bookingId != null) {
            HotelBooking b = hotelBookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Hotel booking not found: " + bookingId));
            if (b.getUser() == null || !b.getUser().getId().equals(user.getId())) {
                throw new AccessDeniedException("You cannot review someone else's booking.");
            }
            if (!b.getHotel().getId().equals(hotelId)) {
                throw new BadRequestException("Booking does not match this hotel.");
            }
            if (!isHotelBookingEligible(b)) {
                throw new BadRequestException("Hotel reviews are eligible only after successful payment and check-out.");
            }
            if (reviewRepository.existsByHotelBookingId(b.getId())) {
                throw new BadRequestException("You have already reviewed this hotel booking.");
            }
            return b;
        }

        List<HotelBooking> bookings = hotelBookingRepository.findByUserIdOrderByCreatedAtDesc(user.getId()).stream()
            .filter(b -> b.getHotel().getId().equals(hotelId))
            .toList();
        if (bookings.isEmpty()) {
            throw new BadRequestException("Only guests with a completed, paid stay at this property can submit a verified review.");
        }
        return bookings.stream()
            .filter(this::isHotelBookingEligible)
            .filter(b -> !reviewRepository.existsByHotelBookingId(b.getId()))
            .findFirst()
            .orElseThrow(() -> new BadRequestException("You have no remaining completed, unreviewed stay at this property."));
    }

    private boolean isHotelBookingEligible(HotelBooking b) {
        return "CONFIRMED".equals(b.getBookingStatus())
            && "SUCCESS".equals(b.getPaymentStatus())
            && b.getCheckOut() != null
            && !b.getCheckOut().isAfter(LocalDate.now());
    }

    private RatingSummaryDto buildSummary(List<Review> active) {
        Map<Integer, Long> dist = new LinkedHashMap<>();
        for (int star = 5; star >= 1; star--) {
            dist.put(star, 0L);
        }
        long total = active.size();
        long sum = 0;
        for (Review r : active) {
            sum += r.getRating();
            dist.computeIfPresent(r.getRating(), (k, v) -> v + 1);
        }
        BigDecimal avg = total == 0
            ? BigDecimal.ZERO.setScale(1, RoundingMode.HALF_UP)
            : BigDecimal.valueOf(sum).divide(BigDecimal.valueOf(total), 1, RoundingMode.HALF_UP);
        return RatingSummaryDto.builder()
            .averageRating(avg)
            .totalReviews(total)
            .distribution(dist)
            .build();
    }

    private ReviewDto toDto(Review r, User currentUser, boolean includeReports) {
        return toDto(r, currentUser, includeReports, null, null);
    }

    private ReviewDto toDto(
        Review r,
        User currentUser,
        boolean includeReports,
        Set<Long> preloadedVotedIds,
        Map<Long, Long> preloadedReportCounts
    ) {
        boolean votedByMe = currentUser != null && (preloadedVotedIds != null
            ? preloadedVotedIds.contains(r.getId())
            : helpfulVoteRepository.existsByReviewIdAndUserId(r.getId(), currentUser.getId()));
        long repCount = !includeReports ? 0L : (preloadedReportCounts != null
            ? preloadedReportCounts.getOrDefault(r.getId(), 0L)
            : reportRepository.countByReviewId(r.getId()));
        boolean isOwner = currentUser != null && r.getUser() != null && r.getUser().getId().equals(currentUser.getId());
        String targetLabel = "FLIGHT".equals(r.getTargetType()) && r.getFlight() != null
            ? r.getFlight().getAirline() + " " + r.getFlight().getFlightNumber()
            : (r.getHotel() != null ? r.getHotel().getName() : "");

        return ReviewDto.builder()
            .id(r.getId())
            .targetType(r.getTargetType())
            .flightId(r.getFlight() != null ? r.getFlight().getId() : null)
            .hotelId(r.getHotel() != null ? r.getHotel().getId() : null)
            .targetLabel(targetLabel)
            .userId(r.getUser() != null ? r.getUser().getId() : null)
            .authorName(r.getAuthorName())
            .rating(r.getRating())
            .title(r.getTitle())
            .comment(r.getComment())
            .verifiedBooking(r.isVerifiedBooking())
            .seededDemo(r.isSeededDemo())
            .helpfulCount(r.getHelpfulCount())
            .votedHelpfulByMe(votedByMe)
            .owner(isOwner)
            .status(r.getStatus())
            .reportCount(repCount)
            .createdAt(r.getCreatedAt())
            .updatedAt(r.getUpdatedAt())
            .replies(r.getReplies().stream().map(rep -> toReplyDto(rep, currentUser)).toList())
            .build();
    }

    private ReviewReplyDto toReplyDto(ReviewReply rep, User currentUser) {
        boolean isOwner = currentUser != null && rep.getUser() != null && rep.getUser().getId().equals(currentUser.getId());
        return ReviewReplyDto.builder()
            .id(rep.getId())
            .reviewId(rep.getReview().getId())
            .userId(rep.getUser() != null ? rep.getUser().getId() : null)
            .authorName(rep.getAuthorName())
            .replyText(rep.getReplyText())
            .seededDemo(rep.isSeededDemo())
            .owner(isOwner)
            .createdAt(rep.getCreatedAt())
            .updatedAt(rep.getUpdatedAt())
            .build();
    }
}
