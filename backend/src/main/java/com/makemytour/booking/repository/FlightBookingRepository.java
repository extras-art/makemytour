package com.makemytour.booking.repository;

import com.makemytour.booking.entity.FlightBooking;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface FlightBookingRepository extends JpaRepository<FlightBooking, Long> {
    Optional<FlightBooking> findByBookingReferenceIgnoreCase(String bookingReference);
    List<FlightBooking> findByUserIdOrderByCreatedAtDesc(Long userId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT b FROM FlightBooking b WHERE b.id = :id")
    Optional<FlightBooking> findByIdWithLock(@Param("id") Long id);
}
