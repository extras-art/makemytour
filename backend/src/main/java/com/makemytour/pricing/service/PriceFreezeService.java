package com.makemytour.pricing.service;

import com.makemytour.common.BadRequestException;
import com.makemytour.common.ResourceNotFoundException;
import com.makemytour.flight.Flight;
import com.makemytour.flight.FlightRepository;
import com.makemytour.pricing.dto.PricingDtos.PriceBreakdownDto;
import com.makemytour.pricing.dto.PricingDtos.PriceFreezeDto;
import com.makemytour.pricing.entity.PriceFreeze;
import com.makemytour.pricing.repository.PriceFreezeRepository;
import com.makemytour.user.User;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;

@Service
public class PriceFreezeService {

    public static final int FREEZE_DURATION_MINUTES = 15;

    private final PriceFreezeRepository freezeRepository;
    private final FlightRepository flightRepository;
    private final DynamicPricingService dynamicPricingService;

    public PriceFreezeService(
        PriceFreezeRepository freezeRepository,
        FlightRepository flightRepository,
        DynamicPricingService dynamicPricingService
    ) {
        this.freezeRepository = freezeRepository;
        this.flightRepository = flightRepository;
        this.dynamicPricingService = dynamicPricingService;
    }

    @Transactional
    public PriceFreezeDto createFreeze(Long flightId, String cabinClass, User user, String guestSessionId) {
        if (user == null && (guestSessionId == null || guestSessionId.isBlank())) {
            throw new BadRequestException("User login or guest session ID is required to freeze a price.");
        }
        Flight flight = flightRepository.findById(flightId)
            .orElseThrow(() -> new ResourceNotFoundException("Flight not found: " + flightId));

        if (flight.getAvailableSeats() <= 0) {
            throw new BadRequestException("Cannot freeze price: no seats available on this flight.");
        }

        String normCabin = dynamicPricingService.normalizeCabin(cabinClass);
        LocalDateTime now = LocalDateTime.now();

        // Prevent duplicate active locks for same owner + flight + cabin
        Optional<PriceFreeze> existing = findActiveLock(flightId, normCabin, user, guestSessionId, now);
        if (existing.isPresent()) {
            return toDto(existing.get(), now);
        }

        PriceBreakdownDto breakdown = dynamicPricingService.calculateBreakdown(flight, normCabin);
        PriceFreeze freeze = freezeRepository.save(PriceFreeze.builder()
            .lockCode(UUID.randomUUID().toString())
            .flight(flight)
            .user(user)
            .guestSessionId(user == null ? guestSessionId : null)
            .cabinClass(normCabin)
            .lockedUnitFare(breakdown.getCurrentFare())
            .originalUnitFare(breakdown.getBaseFare())
            .createdAt(now)
            .expiresAt(now.plusMinutes(FREEZE_DURATION_MINUTES))
            .active(true)
            .build());

        return toDto(freeze, now);
    }

    public PriceFreezeDto getActiveForFlight(Long flightId, String cabinClass, User user, String guestSessionId) {
        if (user == null && (guestSessionId == null || guestSessionId.isBlank())) {
            return null;
        }
        String normCabin = dynamicPricingService.normalizeCabin(cabinClass);
        LocalDateTime now = LocalDateTime.now();
        return findActiveLock(flightId, normCabin, user, guestSessionId, now)
            .map(pf -> toDto(pf, now))
            .orElse(null);
    }

    public PriceFreezeDto getFreeze(String lockIdOrCode, User user, String guestSessionId) {
        PriceFreeze freeze = findByIdOrCode(lockIdOrCode);
        verifyOwnership(freeze, user, guestSessionId);
        return toDto(freeze, LocalDateTime.now());
    }

    @Transactional
    public void releaseFreeze(String lockIdOrCode, User user, String guestSessionId) {
        PriceFreeze freeze = findByIdOrCode(lockIdOrCode);
        verifyOwnership(freeze, user, guestSessionId);
        freeze.setActive(false);
        freezeRepository.save(freeze);
    }

    public PriceFreeze validateUsableFreeze(
        String lockIdOrCode, Long flightId, String cabinClass, User user, String guestSessionId
    ) {
        PriceFreeze freeze = findByIdOrCode(lockIdOrCode);
        verifyOwnership(freeze, user, guestSessionId);
        if (!freeze.getFlight().getId().equals(flightId)) {
            throw new BadRequestException("Price freeze does not match the selected flight.");
        }
        String normCabin = dynamicPricingService.normalizeCabin(cabinClass);
        if (!freeze.getCabinClass().equalsIgnoreCase(normCabin)) {
            throw new BadRequestException("Price freeze does not match the selected cabin class.");
        }
        LocalDateTime now = LocalDateTime.now();
        if (!freeze.isActive() || !freeze.getExpiresAt().isAfter(now)) {
            throw new BadRequestException("Your price freeze has expired. Please review the latest fare.");
        }
        return freeze;
    }

    private Optional<PriceFreeze> findActiveLock(
        Long flightId, String cabinClass, User user, String guestSessionId, LocalDateTime now
    ) {
        if (user != null) {
            return freezeRepository.findFirstByFlightIdAndUserIdAndCabinClassAndActiveTrueAndExpiresAtAfterOrderByCreatedAtDesc(
                flightId, user.getId(), cabinClass, now
            );
        }
        return freezeRepository.findFirstByFlightIdAndGuestSessionIdAndCabinClassAndActiveTrueAndExpiresAtAfterOrderByCreatedAtDesc(
            flightId, guestSessionId, cabinClass, now
        );
    }

    private PriceFreeze findByIdOrCode(String lockIdOrCode) {
        if (lockIdOrCode == null || lockIdOrCode.isBlank()) {
            throw new BadRequestException("Lock identifier is required.");
        }
        if (lockIdOrCode.matches("\\d+")) {
            return freezeRepository.findById(Long.parseLong(lockIdOrCode))
                .orElseThrow(() -> new ResourceNotFoundException("Price freeze not found."));
        }
        return freezeRepository.findByLockCode(lockIdOrCode)
            .orElseThrow(() -> new ResourceNotFoundException("Price freeze not found."));
    }

    private void verifyOwnership(PriceFreeze freeze, User user, String guestSessionId) {
        if (freeze.getUser() != null) {
            if (user == null || !freeze.getUser().getId().equals(user.getId())) {
                throw new AccessDeniedException("You do not have permission to access this price freeze.");
            }
            return;
        }
        if (guestSessionId == null || !guestSessionId.equals(freeze.getGuestSessionId())) {
            throw new AccessDeniedException("You do not have permission to access this price freeze.");
        }
    }

    public PriceFreezeDto toDto(PriceFreeze pf, LocalDateTime now) {
        boolean expired = !pf.isActive() || !pf.getExpiresAt().isAfter(now);
        long remaining = expired ? 0 : Math.max(0, Duration.between(now, pf.getExpiresAt()).getSeconds());
        return PriceFreezeDto.builder()
            .id(pf.getId())
            .lockCode(pf.getLockCode())
            .flightId(pf.getFlight().getId())
            .flightNumber(pf.getFlight().getFlightNumber())
            .cabinClass(pf.getCabinClass())
            .lockedUnitFare(pf.getLockedUnitFare())
            .originalUnitFare(pf.getOriginalUnitFare())
            .createdAt(pf.getCreatedAt())
            .expiresAt(pf.getExpiresAt())
            .remainingSeconds(remaining)
            .active(!expired)
            .expired(expired)
            .build();
    }
}
