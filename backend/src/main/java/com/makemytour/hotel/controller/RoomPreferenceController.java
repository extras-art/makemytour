package com.makemytour.hotel.controller;

import com.makemytour.common.ResourceNotFoundException;
import com.makemytour.hotel.dto.HotelDtos.RoomPreferenceDto;
import com.makemytour.hotel.dto.HotelDtos.RoomPreferenceRequest;
import com.makemytour.hotel.service.RoomPreferenceService;
import com.makemytour.user.User;
import com.makemytour.user.UserRepository;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/hotels/preferences")
@RequiredArgsConstructor
public class RoomPreferenceController {

    private final RoomPreferenceService preferenceService;
    private final UserRepository userRepository;

    @GetMapping
    public RoomPreferenceDto getMyPreferences(Authentication authentication) {
        User user = userRepository.findByEmailIgnoreCase(authentication.getName())
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return preferenceService.getPreferences(user);
    }

    @PutMapping
    public RoomPreferenceDto saveMyPreferences(
        @Valid @RequestBody RoomPreferenceRequest req,
        Authentication authentication
    ) {
        User user = userRepository.findByEmailIgnoreCase(authentication.getName())
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return preferenceService.savePreferences(user, req);
    }
}
