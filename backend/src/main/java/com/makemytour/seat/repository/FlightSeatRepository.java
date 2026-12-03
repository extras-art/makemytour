package com.makemytour.seat.repository;

import com.makemytour.seat.entity.FlightSeat;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface FlightSeatRepository extends JpaRepository<FlightSeat, Long> {

    List<FlightSeat> findByFlightIdOrderByRowNumberAscSeatLetterAsc(Long flightId);

    boolean existsByFlightId(Long flightId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT s FROM FlightSeat s WHERE s.id = :seatId")
    Optional<FlightSeat> findByIdWithLock(@Param("seatId") Long seatId);

    List<FlightSeat> findByFlightIdAndIdIn(Long flightId, List<Long> seatIds);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT s FROM FlightSeat s WHERE s.flight.id = :flightId AND s.id IN :seatIds")
    List<FlightSeat> findAllByFlightAndIdsWithLock(
        @Param("flightId") Long flightId,
        @Param("seatIds") List<Long> seatIds
    );

    @Query("SELECT s FROM FlightSeat s WHERE s.flight.id = :flightId AND s.heldBySession = :sessionId")
    List<FlightSeat> findHeldBySession(
        @Param("flightId") Long flightId,
        @Param("sessionId") String sessionId
    );
}
