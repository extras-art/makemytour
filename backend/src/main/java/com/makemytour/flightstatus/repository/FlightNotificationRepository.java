package com.makemytour.flightstatus.repository;

import com.makemytour.flightstatus.entity.FlightNotification;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface FlightNotificationRepository extends JpaRepository<FlightNotification, Long> {
    List<FlightNotification> findTop50ByUserIdOrderByCreatedAtDesc(Long userId);
    Optional<FlightNotification> findByIdAndUserId(Long id, Long userId);
    boolean existsByUserIdAndEventKey(Long userId, String eventKey);
    void deleteByUserId(Long userId);
}
