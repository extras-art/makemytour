package com.makemytour.hotel.repository;

import com.makemytour.hotel.entity.HotelRoomImage;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface HotelRoomImageRepository extends JpaRepository<HotelRoomImage, Long> {
    List<HotelRoomImage> findByRoomTypeIdOrderByDisplayOrderAsc(Long roomTypeId);
}
