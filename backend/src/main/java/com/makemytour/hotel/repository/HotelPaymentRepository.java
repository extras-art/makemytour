package com.makemytour.hotel.repository;

import com.makemytour.hotel.entity.HotelPayment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface HotelPaymentRepository extends JpaRepository<HotelPayment, Long> {
    Optional<HotelPayment> findTopByBookingIdOrderByCreatedAtDesc(Long bookingId);
}
