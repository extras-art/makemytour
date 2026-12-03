package com.makemytour.refund.repository;

import com.makemytour.refund.entity.CancellationRequest;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CancellationRequestRepository extends JpaRepository<CancellationRequest, Long> {
    List<CancellationRequest> findByBookingIdOrderByRequestedAtDesc(Long bookingId);
}
