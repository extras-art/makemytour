package com.makemytour.hotel.repository;

import com.makemytour.hotel.entity.HotelRoomAvailability;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface HotelRoomAvailabilityRepository extends JpaRepository<HotelRoomAvailability, Long> {

    Optional<HotelRoomAvailability> findByRoomTypeIdAndAvailabilityDate(Long roomTypeId, LocalDate availabilityDate);

    @Query("""
        SELECT a FROM HotelRoomAvailability a
        WHERE a.roomType.id = :roomTypeId
          AND a.availabilityDate >= :checkIn
          AND a.availabilityDate < :checkOut
        ORDER BY a.availabilityDate ASC
        """)
    List<HotelRoomAvailability> findForStay(
        @Param("roomTypeId") Long roomTypeId,
        @Param("checkIn") LocalDate checkIn,
        @Param("checkOut") LocalDate checkOut
    );

    @Query("""
        SELECT a FROM HotelRoomAvailability a
        WHERE a.roomType.id IN :roomTypeIds
          AND a.availabilityDate >= :checkIn
          AND a.availabilityDate < :checkOut
        ORDER BY a.availabilityDate ASC
        """)
    List<HotelRoomAvailability> findForStayByRoomIds(
        @Param("roomTypeIds") List<Long> roomTypeIds,
        @Param("checkIn") LocalDate checkIn,
        @Param("checkOut") LocalDate checkOut
    );

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
        SELECT a FROM HotelRoomAvailability a
        WHERE a.roomType.id = :roomTypeId
          AND a.availabilityDate >= :checkIn
          AND a.availabilityDate < :checkOut
        ORDER BY a.availabilityDate ASC
        """)
    List<HotelRoomAvailability> findForStayWithLock(
        @Param("roomTypeId") Long roomTypeId,
        @Param("checkIn") LocalDate checkIn,
        @Param("checkOut") LocalDate checkOut
    );
}
