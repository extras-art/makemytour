package com.makemytour.hotel.repository;

import com.makemytour.hotel.entity.UserRoomPreference;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserRoomPreferenceRepository extends JpaRepository<UserRoomPreference, Long> {
    Optional<UserRoomPreference> findByUserId(Long userId);
}
