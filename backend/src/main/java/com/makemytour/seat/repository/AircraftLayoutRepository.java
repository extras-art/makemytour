package com.makemytour.seat.repository;

import com.makemytour.seat.entity.AircraftLayout;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface AircraftLayoutRepository extends JpaRepository<AircraftLayout, Long> {
    Optional<AircraftLayout> findByLayoutCode(String layoutCode);
}
