package com.makemytour.hotel.repository;

import com.makemytour.hotel.entity.HotelRoomAmenity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface HotelRoomAmenityRepository extends JpaRepository<HotelRoomAmenity, Long> {
    List<HotelRoomAmenity> findByRoomTypeId(Long roomTypeId);
}
