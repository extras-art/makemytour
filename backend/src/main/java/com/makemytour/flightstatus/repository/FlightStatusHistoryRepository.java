package com.makemytour.flightstatus.repository;

import com.makemytour.flightstatus.entity.FlightStatusHistory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface FlightStatusHistoryRepository extends JpaRepository<FlightStatusHistory, Long> {
    List<FlightStatusHistory> findByFlightIdOrderByRecordedAtDesc(Long flightId);
}
