package com.makemytour.review.repository;

import com.makemytour.review.entity.Review;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ReviewRepository extends JpaRepository<Review, Long> {

    long countBySeededDemoTrue();

    List<Review> findByTargetTypeAndFlightIdAndStatus(String targetType, Long flightId, String status);

    List<Review> findByTargetTypeAndHotelIdAndStatus(String targetType, Long hotelId, String status);

    @EntityGraph(attributePaths = {"user", "flight", "hotel"})
    @Query("""
        SELECT r FROM Review r
        WHERE r.targetType = 'FLIGHT'
          AND r.flight.id = :flightId
          AND r.status = 'ACTIVE'
          AND (:rating IS NULL OR r.rating = :rating)
        """)
    Page<Review> findActiveFlightReviews(
        @Param("flightId") Long flightId,
        @Param("rating") Integer rating,
        Pageable pageable
    );

    @EntityGraph(attributePaths = {"user", "flight", "hotel"})
    @Query("""
        SELECT r FROM Review r
        WHERE r.targetType = 'HOTEL'
          AND r.hotel.id = :hotelId
          AND r.status = 'ACTIVE'
          AND (:rating IS NULL OR r.rating = :rating)
        """)
    Page<Review> findActiveHotelReviews(
        @Param("hotelId") Long hotelId,
        @Param("rating") Integer rating,
        Pageable pageable
    );

    @EntityGraph(attributePaths = {"user", "flight", "hotel"})
    @Query("""
        SELECT r FROM Review r
        WHERE (:status IS NULL OR :status = '' OR r.status = :status)
        ORDER BY r.createdAt DESC
        """)
    Page<Review> findForAdminModeration(@Param("status") String status, Pageable pageable);

    boolean existsByFlightBookingId(Long flightBookingId);

    boolean existsByHotelBookingId(Long hotelBookingId);
}
