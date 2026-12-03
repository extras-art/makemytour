package com.makemytour.pricing.repository;

import com.makemytour.pricing.entity.FlightPriceHistory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface FlightPriceHistoryRepository extends JpaRepository<FlightPriceHistory, Long> {
    List<FlightPriceHistory> findByFlightIdAndCabinClassAndRecordedAtAfterOrderByRecordedAtAsc(
        Long flightId, String cabinClass, LocalDateTime after
    );

    Optional<FlightPriceHistory> findTopByFlightIdAndCabinClassOrderByRecordedAtDesc(Long flightId, String cabinClass);

    boolean existsByFlightId(Long flightId);
}
