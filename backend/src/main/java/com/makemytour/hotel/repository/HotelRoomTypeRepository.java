package com.makemytour.hotel.repository;

import com.makemytour.hotel.entity.HotelRoomType;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface HotelRoomTypeRepository extends JpaRepository<HotelRoomType, Long> {
    List<HotelRoomType> findByHotelIdAndActiveTrueOrderByPricePerNightAsc(Long hotelId);
}
