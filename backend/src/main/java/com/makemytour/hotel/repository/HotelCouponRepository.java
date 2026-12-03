package com.makemytour.hotel.repository;

import com.makemytour.hotel.entity.HotelCoupon;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface HotelCouponRepository extends JpaRepository<HotelCoupon, Long> {
    Optional<HotelCoupon> findByCodeIgnoreCase(String code);
    List<HotelCoupon> findByActiveTrueOrderByCodeAsc();
}
