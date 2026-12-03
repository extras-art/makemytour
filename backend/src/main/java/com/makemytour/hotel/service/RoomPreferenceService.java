package com.makemytour.hotel.service;

import com.makemytour.common.BadRequestException;
import com.makemytour.hotel.dto.HotelDtos.RoomPreferenceDto;
import com.makemytour.hotel.dto.HotelDtos.RoomPreferenceRequest;
import com.makemytour.hotel.entity.UserRoomPreference;
import com.makemytour.hotel.repository.UserRoomPreferenceRepository;
import com.makemytour.user.User;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class RoomPreferenceService {

    private static final Set<String> VALID_CATEGORIES = Set.of("STANDARD", "DELUXE", "PREMIUM", "SUITE", "FAMILY", "NONE");
    private static final Set<String> VALID_BEDS = Set.of("SINGLE", "DOUBLE", "TWIN", "KING", "NONE");
    private static final Set<String> VALID_VIEWS = Set.of("CITY", "SEA", "MOUNTAIN", "GARDEN", "NONE");

    private final UserRoomPreferenceRepository preferenceRepository;

    @Transactional(readOnly = true)
    public RoomPreferenceDto getPreferences(User user) {
        return preferenceRepository.findByUserId(user.getId())
            .map(this::toDto)
            .orElseGet(() -> RoomPreferenceDto.builder()
                .preferredCategory("NONE")
                .preferredBedConfig("NONE")
                .preferredView("NONE")
                .preferredAmenities(List.of())
                .build());
    }

    @Transactional
    public RoomPreferenceDto savePreferences(User user, RoomPreferenceRequest req) {
        String cat = normalize(req.getPreferredCategory(), VALID_CATEGORIES, "room category");
        String bed = normalize(req.getPreferredBedConfig(), VALID_BEDS, "bed configuration");
        String view = normalize(req.getPreferredView(), VALID_VIEWS, "room view");

        List<String> amenities = req.getPreferredAmenities() == null
            ? List.of()
            : req.getPreferredAmenities().stream()
                .filter(a -> a != null && !a.isBlank())
                .map(String::trim)
                .distinct()
                .limit(10)
                .toList();

        UserRoomPreference pref = preferenceRepository.findByUserId(user.getId())
            .orElseGet(() -> UserRoomPreference.builder().user(user).build());
        pref.setPreferredCategory(cat);
        pref.setPreferredBedConfig(bed);
        pref.setPreferredView(view);
        pref.setPreferredAmenities(amenities.isEmpty() ? null : String.join(",", amenities));
        pref = preferenceRepository.save(pref);
        return toDto(pref);
    }

    private String normalize(String raw, Set<String> allowed, String label) {
        String val = (raw == null || raw.isBlank()) ? "NONE" : raw.trim().toUpperCase();
        if (!allowed.contains(val)) {
            throw new BadRequestException("Unsupported " + label + ": " + raw);
        }
        return val;
    }

    private RoomPreferenceDto toDto(UserRoomPreference p) {
        List<String> amenities = (p.getPreferredAmenities() == null || p.getPreferredAmenities().isBlank())
            ? List.of()
            : Arrays.stream(p.getPreferredAmenities().split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .collect(Collectors.toList());

        return RoomPreferenceDto.builder()
            .preferredCategory(p.getPreferredCategory())
            .preferredBedConfig(p.getPreferredBedConfig())
            .preferredView(p.getPreferredView())
            .preferredAmenities(amenities)
            .build();
    }
}
