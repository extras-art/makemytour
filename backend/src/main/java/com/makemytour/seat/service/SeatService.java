package com.makemytour.seat.service;

import com.makemytour.common.BadRequestException;
import com.makemytour.common.ConflictException;
import com.makemytour.common.ResourceNotFoundException;
import com.makemytour.flight.Flight;
import com.makemytour.flight.FlightRepository;
import com.makemytour.seat.dto.SeatDtos.*;
import com.makemytour.seat.entity.AircraftLayout;
import com.makemytour.seat.entity.FlightSeat;
import com.makemytour.seat.entity.UserSeatPreference;
import com.makemytour.seat.repository.FlightSeatRepository;
import com.makemytour.seat.repository.UserSeatPreferenceRepository;
import com.makemytour.user.User;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.*;

@Service
@RequiredArgsConstructor
public class SeatService {

    private final FlightRepository flightRepository;
    private final FlightSeatRepository seatRepository;
    private final UserSeatPreferenceRepository preferenceRepository;

    private static final int HOLD_MINUTES = 10;
    private static final Set<String> VALID_PREFS = Set.of("WINDOW", "AISLE", "EXTRA_LEGROOM", "NONE");

    @Transactional
    public SeatMapResponseDto getSeatMap(Long flightId, User user, String sessionId) {
        Flight flight = flightRepository.findById(flightId)
            .orElseThrow(() -> new ResourceNotFoundException("Flight not found: " + flightId));

        List<FlightSeat> seats = seatRepository.findByFlightIdOrderByRowNumberAscSeatLetterAsc(flightId);
        if (seats.isEmpty()) {
            throw new ResourceNotFoundException("No seat map configured for flight: " + flightId);
        }

        // Release expired holds cleanly
        LocalDateTime now = LocalDateTime.now();
        List<FlightSeat> expired = new ArrayList<>();
        for (FlightSeat s : seats) {
            if (s.getHeldBySession() != null && s.getHoldExpiresAt() != null && !s.getHoldExpiresAt().isAfter(now)) {
                s.setHeldBySession(null);
                s.setHoldExpiresAt(null);
                expired.add(s);
            }
        }
        if (!expired.isEmpty()) {
            seatRepository.saveAll(expired);
        }

        String savedPref = user != null
            ? preferenceRepository.findByUserId(user.getId()).map(UserSeatPreference::getPreferredPosition).orElse("NONE")
            : "NONE";

        AircraftLayout layout = seats.get(0).getLayout();
        int available = 0;
        int occupied = 0;
        List<SeatDto> seatDtos = new ArrayList<>(seats.size());

        for (FlightSeat s : seats) {
            boolean heldActive = s.getHeldBySession() != null && s.getHoldExpiresAt() != null && s.getHoldExpiresAt().isAfter(now);
            boolean heldByMe = heldActive && sessionId != null && sessionId.equals(s.getHeldBySession());

            String effectiveStatus = s.getStatus();
            if ("AVAILABLE".equals(effectiveStatus) && heldActive && !heldByMe) {
                effectiveStatus = "HELD";
            }
            if ("AVAILABLE".equals(effectiveStatus)) available++;
            else if ("OCCUPIED".equals(effectiveStatus)) occupied++;

            seatDtos.add(toSeatDto(s, effectiveStatus, heldByMe, savedPref));
        }

        return SeatMapResponseDto.builder()
            .flightId(flight.getId())
            .flightNumber(flight.getFlightNumber())
            .airline(flight.getAirline())
            .originCode(flight.getOriginCode())
            .destinationCode(flight.getDestinationCode())
            .aircraftName(layout.getAircraftName())
            .layoutCode(layout.getLayoutCode())
            .cabinConfig(layout.getCabinConfig())
            .totalRows(layout.getTotalRows())
            .availableCount(available)
            .occupiedCount(occupied)
            .savedPreference(savedPref)
            .seats(seatDtos)
            .build();
    }

    @Transactional
    public SeatDto holdSeat(Long flightId, Long seatId, String sessionId) {
        if (sessionId == null || sessionId.isBlank()) {
            throw new BadRequestException("Session ID is required to hold a seat.");
        }
        FlightSeat seat = seatRepository.findByIdWithLock(seatId)
            .filter(s -> s.getFlight().getId().equals(flightId))
            .orElseThrow(() -> new ResourceNotFoundException("Seat not found for flight."));

        LocalDateTime now = LocalDateTime.now();
        if (!"AVAILABLE".equals(seat.getStatus())) {
            throw new ConflictException("Seat " + seat.getSeatNumber() + " is already " + seat.getStatus().toLowerCase() + ".");
        }
        boolean heldActive = seat.getHeldBySession() != null && seat.getHoldExpiresAt() != null && seat.getHoldExpiresAt().isAfter(now);
        if (heldActive && !sessionId.equals(seat.getHeldBySession())) {
            throw new ConflictException("Seat " + seat.getSeatNumber() + " is currently held by another traveller.");
        }

        seat.setHeldBySession(sessionId);
        seat.setHoldExpiresAt(now.plusMinutes(HOLD_MINUTES));
        seat = seatRepository.save(seat);
        return toSeatDto(seat, "AVAILABLE", true, "NONE");
    }

    @Transactional
    public void releaseSeat(Long flightId, Long seatId, String sessionId) {
        FlightSeat seat = seatRepository.findByIdWithLock(seatId)
            .filter(s -> s.getFlight().getId().equals(flightId))
            .orElseThrow(() -> new ResourceNotFoundException("Seat not found for flight."));

        if (sessionId != null && sessionId.equals(seat.getHeldBySession())) {
            seat.setHeldBySession(null);
            seat.setHoldExpiresAt(null);
            seatRepository.save(seat);
        }
    }

    @Transactional(readOnly = true)
    public SeatSelectionValidationDto validateSelection(Long flightId, List<Long> seatIds, String sessionId) {
        if (seatIds == null || seatIds.isEmpty()) {
            return SeatSelectionValidationDto.builder()
                .valid(true)
                .unavailableSeatIds(List.of())
                .selectedSeats(List.of())
                .totalSeatCharges(BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP))
                .message("No seats selected; airline will assign seats at check-in.")
                .build();
        }
        Set<Long> unique = new HashSet<>(seatIds);
        if (unique.size() != seatIds.size()) {
            throw new BadRequestException("Duplicate seat selection is not allowed for passengers in the same booking.");
        }

        List<FlightSeat> seats = seatRepository.findByFlightIdAndIdIn(flightId, seatIds);
        if (seats.size() != seatIds.size()) {
            throw new BadRequestException("One or more selected seats do not belong to this flight.");
        }

        LocalDateTime now = LocalDateTime.now();
        List<Long> unavailable = new ArrayList<>();
        List<SeatDto> validDtos = new ArrayList<>();
        BigDecimal total = BigDecimal.ZERO;

        for (FlightSeat s : seats) {
            boolean heldByOther = s.getHeldBySession() != null
                && s.getHoldExpiresAt() != null
                && s.getHoldExpiresAt().isAfter(now)
                && (sessionId == null || !sessionId.equals(s.getHeldBySession()));

            if (!"AVAILABLE".equals(s.getStatus()) || heldByOther) {
                unavailable.add(s.getId());
            } else {
                total = total.add(s.getPrice());
                validDtos.add(toSeatDto(s, "AVAILABLE", sessionId != null && sessionId.equals(s.getHeldBySession()), "NONE"));
            }
        }

        boolean ok = unavailable.isEmpty();
        return SeatSelectionValidationDto.builder()
            .valid(ok)
            .unavailableSeatIds(unavailable)
            .selectedSeats(validDtos)
            .totalSeatCharges(total.setScale(2, RoundingMode.HALF_UP))
            .message(ok ? "All selected seats are available." : "Some selected seats are no longer available. Please choose another seat.")
            .build();
    }

    @Transactional
    public Map<Long, FlightSeat> lockSeatsForBooking(Long flightId, List<Long> seatIds, String sessionId) {
        if (seatIds == null || seatIds.isEmpty()) {
            return Map.of();
        }
        Set<Long> unique = new HashSet<>(seatIds);
        if (unique.size() != seatIds.size()) {
            throw new BadRequestException("Two passengers in the same booking cannot be assigned the same seat.");
        }

        List<FlightSeat> locked = seatRepository.findAllByFlightAndIdsWithLock(flightId, seatIds);
        if (locked.size() != seatIds.size()) {
            throw new BadRequestException("One or more selected seats do not exist on this flight.");
        }

        LocalDateTime now = LocalDateTime.now();
        Map<Long, FlightSeat> map = new HashMap<>();
        for (FlightSeat s : locked) {
            boolean heldByOther = s.getHeldBySession() != null
                && s.getHoldExpiresAt() != null
                && s.getHoldExpiresAt().isAfter(now)
                && (sessionId == null || !sessionId.equals(s.getHeldBySession()));

            if (!"AVAILABLE".equals(s.getStatus()) || heldByOther) {
                throw new ConflictException("Seat " + s.getSeatNumber() + " is no longer available. Please select another seat.");
            }
            if (sessionId != null && !sessionId.isBlank()) {
                s.setHeldBySession(sessionId);
                s.setHoldExpiresAt(now.plusMinutes(HOLD_MINUTES));
            }
            map.put(s.getId(), s);
        }
        seatRepository.saveAll(locked);
        return map;
    }

    @Transactional
    public void confirmSeatsOnPaymentSuccess(Long flightId, List<Long> seatIds, String sessionId) {
        if (seatIds == null || seatIds.isEmpty()) return;
        List<FlightSeat> locked = seatRepository.findAllByFlightAndIdsWithLock(flightId, seatIds);
        if (locked.size() != seatIds.size()) {
            throw new BadRequestException("One or more assigned seats could not be found.");
        }
        LocalDateTime now = LocalDateTime.now();
        for (FlightSeat s : locked) {
            boolean heldByOther = s.getHeldBySession() != null
                && s.getHoldExpiresAt() != null
                && s.getHoldExpiresAt().isAfter(now)
                && (sessionId == null || !sessionId.equals(s.getHeldBySession()));
            if (!"AVAILABLE".equals(s.getStatus()) || heldByOther) {
                throw new ConflictException("Seat " + s.getSeatNumber() + " was booked by another traveller before payment completed.");
            }
            s.setStatus("OCCUPIED");
            s.setHeldBySession(null);
            s.setHoldExpiresAt(null);
        }
        seatRepository.saveAll(locked);
    }

    @Transactional
    public void releaseSeatsOnPaymentFailure(Long flightId, List<Long> seatIds, String sessionId) {
        if (seatIds == null || seatIds.isEmpty()) return;
        List<FlightSeat> locked = seatRepository.findAllByFlightAndIdsWithLock(flightId, seatIds);
        for (FlightSeat s : locked) {
            if ("AVAILABLE".equals(s.getStatus()) && (sessionId == null || sessionId.equals(s.getHeldBySession()))) {
                s.setHeldBySession(null);
                s.setHoldExpiresAt(null);
            }
        }
        seatRepository.saveAll(locked);
    }

    @Transactional(readOnly = true)
    public SeatPreferenceDto getPreference(User user) {
        String pref = preferenceRepository.findByUserId(user.getId())
            .map(UserSeatPreference::getPreferredPosition)
            .orElse("NONE");
        return SeatPreferenceDto.builder().preferredPosition(pref).build();
    }

    @Transactional
    public SeatPreferenceDto savePreference(User user, String rawPref) {
        String pref = rawPref != null ? rawPref.trim().toUpperCase() : "NONE";
        if (!VALID_PREFS.contains(pref)) {
            throw new BadRequestException("Invalid seat preference. Choose WINDOW, AISLE, EXTRA_LEGROOM, or NONE.");
        }
        UserSeatPreference entity = preferenceRepository.findByUserId(user.getId())
            .orElseGet(() -> UserSeatPreference.builder().user(user).build());
        entity.setPreferredPosition(pref);
        preferenceRepository.save(entity);
        return SeatPreferenceDto.builder().preferredPosition(pref).build();
    }

    private SeatDto toSeatDto(FlightSeat s, String effectiveStatus, boolean heldByMe, String savedPref) {
        boolean matches = false;
        if ("AVAILABLE".equals(effectiveStatus) && savedPref != null && !"NONE".equals(savedPref)) {
            matches = switch (savedPref) {
                case "WINDOW" -> "WINDOW".equals(s.getPositionType());
                case "AISLE" -> "AISLE".equals(s.getPositionType());
                case "EXTRA_LEGROOM" -> "EXTRA_LEGROOM".equals(s.getSeatCategory()) || s.isExitRow();
                default -> false;
            };
        }
        return SeatDto.builder()
            .id(s.getId())
            .seatNumber(s.getSeatNumber())
            .rowNumber(s.getRowNumber())
            .seatLetter(s.getSeatLetter())
            .cabinClass(s.getCabinClass())
            .seatCategory(s.getSeatCategory())
            .positionType(s.getPositionType())
            .price(s.getPrice())
            .exitRow(s.isExitRow())
            .nonReclining(s.isNonReclining())
            .status(effectiveStatus)
            .heldByCurrentSession(heldByMe)
            .holdExpiresAt(s.getHoldExpiresAt())
            .matchesPreference(matches)
            .build();
    }
}
