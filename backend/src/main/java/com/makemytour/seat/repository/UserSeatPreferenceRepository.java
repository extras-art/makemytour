package com.makemytour.seat.repository;

import com.makemytour.seat.entity.UserSeatPreference;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserSeatPreferenceRepository extends JpaRepository<UserSeatPreference, Long> {
    Optional<UserSeatPreference> findByUserId(Long userId);
}
