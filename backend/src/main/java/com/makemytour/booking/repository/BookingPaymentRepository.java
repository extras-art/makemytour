package com.makemytour.booking.repository;

import com.makemytour.booking.entity.BookingPayment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface BookingPaymentRepository extends JpaRepository<BookingPayment, Long> {
    Optional<BookingPayment> findTopByBookingIdOrderByPaidAtDesc(Long bookingId);
}
