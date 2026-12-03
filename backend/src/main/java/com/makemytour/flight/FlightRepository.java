package com.makemytour.flight;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface FlightRepository extends JpaRepository<Flight, Long> {
    Optional<Flight> findByFlightNumberIgnoreCase(String flightNumber);
    List<Flight> findByFlightNumberInIgnoreCase(List<String> flightNumbers);
    List<Flight> findAllByOrderByFlightNumberAsc();

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT f FROM Flight f WHERE f.id = :id")
    Optional<Flight> findByIdWithLock(@Param("id") Long id);

    @Query("""
        SELECT f FROM Flight f
        WHERE (:origin IS NULL OR :origin = ''
               OR LOWER(f.originCity) LIKE LOWER(CONCAT('%', :origin, '%'))
               OR LOWER(f.originCode) = LOWER(:origin))
          AND (:destination IS NULL OR :destination = ''
               OR LOWER(f.destinationCity) LIKE LOWER(CONCAT('%', :destination, '%'))
               OR LOWER(f.destinationCode) = LOWER(:destination))
          AND (:startDate IS NULL OR f.scheduledDeparture >= :startDate)
          AND (:endDate IS NULL OR f.scheduledDeparture < :endDate)
          AND f.availableSeats >= :passengers
        """)
    List<Flight> searchInventory(
        @Param("origin") String origin,
        @Param("destination") String destination,
        @Param("startDate") LocalDateTime startDate,
        @Param("endDate") LocalDateTime endDate,
        @Param("passengers") int passengers
    );
}
