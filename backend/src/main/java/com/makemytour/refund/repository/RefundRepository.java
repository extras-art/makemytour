package com.makemytour.refund.repository;

import com.makemytour.refund.entity.Refund;
import com.makemytour.refund.enums.RefundStatusEnum;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface RefundRepository extends JpaRepository<Refund, Long> {
    List<Refund> findByUserIdOrderByInitiatedAtDesc(Long userId);
    List<Refund> findByBookingIdOrderByInitiatedAtDesc(Long bookingId);
    long countByStatus(RefundStatusEnum status);

    @EntityGraph(attributePaths = {"booking", "booking.flight", "user", "cancellationRequest"})
    @Query("""
        SELECT r FROM Refund r
        JOIN r.booking b
        JOIN b.flight f
        JOIN r.user u
        JOIN r.cancellationRequest c
        WHERE (:status IS NULL OR r.status = :status)
          AND (:fromDate IS NULL OR r.initiatedAt >= :fromDate)
          AND (:toDate IS NULL OR r.initiatedAt <= :toDate)
          AND (:query IS NULL OR :query = ''
               OR LOWER(r.refundReference) LIKE LOWER(CONCAT('%', :query, '%'))
               OR LOWER(b.bookingReference) LIKE LOWER(CONCAT('%', :query, '%'))
               OR LOWER(u.email) LIKE LOWER(CONCAT('%', :query, '%'))
               OR LOWER(f.flightNumber) LIKE LOWER(CONCAT('%', :query, '%')))
        ORDER BY r.initiatedAt DESC
        """)
    Page<Refund> searchAdminRefunds(
        @Param("status") RefundStatusEnum status,
        @Param("fromDate") LocalDateTime fromDate,
        @Param("toDate") LocalDateTime toDate,
        @Param("query") String query,
        Pageable pageable
    );
}
