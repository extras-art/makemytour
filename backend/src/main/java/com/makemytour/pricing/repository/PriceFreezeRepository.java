package com.makemytour.pricing.repository;

import com.makemytour.pricing.entity.PriceFreeze;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.Optional;

public interface PriceFreezeRepository extends JpaRepository<PriceFreeze, Long> {
    Optional<PriceFreeze> findByLockCode(String lockCode);

    Optional<PriceFreeze> findFirstByFlightIdAndUserIdAndCabinClassAndActiveTrueAndExpiresAtAfterOrderByCreatedAtDesc(
        Long flightId, Long userId, String cabinClass, LocalDateTime now
    );

    Optional<PriceFreeze> findFirstByFlightIdAndGuestSessionIdAndCabinClassAndActiveTrueAndExpiresAtAfterOrderByCreatedAtDesc(
        Long flightId, String guestSessionId, String cabinClass, LocalDateTime now
    );
}
