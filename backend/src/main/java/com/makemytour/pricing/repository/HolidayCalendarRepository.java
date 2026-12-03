package com.makemytour.pricing.repository;

import com.makemytour.pricing.entity.HolidayCalendar;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface HolidayCalendarRepository extends JpaRepository<HolidayCalendar, Long> {
    @Query("SELECT h FROM HolidayCalendar h WHERE h.active = true AND :travelDate BETWEEN h.startDate AND h.endDate")
    List<HolidayCalendar> findActiveHolidaysOn(@Param("travelDate") LocalDate travelDate);

    List<HolidayCalendar> findAllByOrderByStartDateAsc();
}
