package com.makemytour.flightstatus.repository;

import com.makemytour.flightstatus.entity.TrackedFlight;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface TrackedFlightRepository extends JpaRepository<TrackedFlight, Long> {
    @Query("SELECT tf FROM TrackedFlight tf JOIN FETCH tf.flight WHERE tf.user.id = :userId ORDER BY tf.createdAt ASC")
    List<TrackedFlight> findByUserIdWithFlightOrderByCreatedAtAsc(@Param("userId") Long userId);

    @Query("SELECT tf FROM TrackedFlight tf JOIN FETCH tf.user WHERE tf.flight.id = :flightId")
    List<TrackedFlight> findByFlightIdWithUser(@Param("flightId") Long flightId);

    boolean existsByUserIdAndFlightId(Long userId, Long flightId);

    void deleteByUserIdAndFlightId(Long userId, Long flightId);
}
