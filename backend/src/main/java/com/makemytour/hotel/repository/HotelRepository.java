package com.makemytour.hotel.repository;

import com.makemytour.hotel.entity.Hotel;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface HotelRepository extends JpaRepository<Hotel, Long> {

    @EntityGraph(attributePaths = {"roomTypes"})
    List<Hotel> findByActiveTrueOrderByGuestRatingDesc();

    @Query("""
        SELECT DISTINCT h FROM Hotel h
        WHERE h.active = true
          AND (:query IS NULL OR :query = ''
               OR LOWER(h.destinationCity) LIKE LOWER(CONCAT('%', :query, '%'))
               OR LOWER(h.locality) LIKE LOWER(CONCAT('%', :query, '%'))
               OR LOWER(h.name) LIKE LOWER(CONCAT('%', :query, '%')))
        """)
    List<Hotel> searchActiveByDestination(@Param("query") String query);

    @Query("SELECT DISTINCT h.destinationCity FROM Hotel h WHERE h.active = true ORDER BY h.destinationCity ASC")
    List<String> findDistinctDestinationCities();
}
