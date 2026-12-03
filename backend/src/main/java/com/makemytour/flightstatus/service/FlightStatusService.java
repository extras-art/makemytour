package com.makemytour.flightstatus.service;

import com.makemytour.common.BadRequestException;
import com.makemytour.common.ConflictException;
import com.makemytour.common.ResourceNotFoundException;
import com.makemytour.flight.Flight;
import com.makemytour.flight.FlightRepository;
import com.makemytour.flightstatus.dto.FlightStatusDto;
import com.makemytour.flightstatus.entity.TrackedFlight;
import com.makemytour.flightstatus.repository.TrackedFlightRepository;
import com.makemytour.user.User;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collections;
import java.util.List;

@Service
public class FlightStatusService {

    private final FlightRepository flightRepository;
    private final TrackedFlightRepository trackedFlightRepository;

    public FlightStatusService(
        FlightRepository flightRepository,
        TrackedFlightRepository trackedFlightRepository
    ) {
        this.flightRepository = flightRepository;
        this.trackedFlightRepository = trackedFlightRepository;
    }

    public FlightStatusDto getByFlightNumber(String rawFlightNumber) {
        String normalized = normalizeFlightNumber(rawFlightNumber);
        Flight flight = flightRepository.findByFlightNumberIgnoreCase(normalized)
            .orElseThrow(() -> new ResourceNotFoundException("Flight not found: " + normalized));
        return toDto(flight);
    }

    public List<FlightStatusDto> getAllFlights() {
        return flightRepository.findAllByOrderByFlightNumberAsc()
            .stream()
            .map(this::toDto)
            .toList();
    }

    public List<FlightStatusDto> getBatchByFlightNumbers(List<String> rawNumbers) {
        if (rawNumbers == null || rawNumbers.isEmpty()) {
            return Collections.emptyList();
        }
        List<String> normalized = rawNumbers.stream()
            .filter(s -> s != null && !s.isBlank())
            .map(s -> s.replaceAll("[\\s-]+", "").toUpperCase())
            .distinct()
            .toList();
        if (normalized.isEmpty()) {
            return Collections.emptyList();
        }
        return flightRepository.findByFlightNumberInIgnoreCase(normalized)
            .stream()
            .map(this::toDto)
            .toList();
    }

    public List<FlightStatusDto> getTrackedFlights(Long userId) {
        return trackedFlightRepository.findByUserIdWithFlightOrderByCreatedAtAsc(userId)
            .stream()
            .map(tf -> toDto(tf.getFlight()))
            .toList();
    }

    @Transactional
    public FlightStatusDto trackFlight(User user, String rawFlightNumber) {
        String normalized = normalizeFlightNumber(rawFlightNumber);
        Flight flight = flightRepository.findByFlightNumberIgnoreCase(normalized)
            .orElseThrow(() -> new ResourceNotFoundException("Flight not found: " + normalized));

        if (trackedFlightRepository.existsByUserIdAndFlightId(user.getId(), flight.getId())) {
            throw new ConflictException("Flight " + flight.getFlightNumber() + " is already in your tracked flights.");
        }

        trackedFlightRepository.save(
            TrackedFlight.builder()
                .user(user)
                .flight(flight)
                .build()
        );
        return toDto(flight);
    }

    @Transactional
    public void untrackFlight(Long userId, String rawFlightNumber) {
        String normalized = normalizeFlightNumber(rawFlightNumber);
        Flight flight = flightRepository.findByFlightNumberIgnoreCase(normalized)
            .orElseThrow(() -> new ResourceNotFoundException("Flight not found: " + normalized));

        if (!trackedFlightRepository.existsByUserIdAndFlightId(userId, flight.getId())) {
            throw new ResourceNotFoundException("Flight " + flight.getFlightNumber() + " is not in your tracked flights.");
        }
        trackedFlightRepository.deleteByUserIdAndFlightId(userId, flight.getId());
    }

    public static String normalizeFlightNumber(String raw) {
        if (raw == null || raw.trim().isEmpty()) {
            throw new BadRequestException("Please enter a flight number.");
        }
        return raw.replaceAll("[\\s-]+", "").toUpperCase();
    }

    public FlightStatusDto toDto(Flight f) {
        return FlightStatusDto.builder()
            .id(f.getId())
            .flightNumber(f.getFlightNumber())
            .airline(f.getAirline())
            .originCity(f.getOriginCity())
            .originCode(f.getOriginCode())
            .destinationCity(f.getDestinationCity())
            .destinationCode(f.getDestinationCode())
            .scheduledDeparture(f.getScheduledDeparture())
            .revisedDeparture(f.getRevisedDeparture())
            .scheduledArrival(f.getScheduledArrival())
            .estimatedArrival(f.getEstimatedArrival())
            .actualArrival(f.getActualArrival())
            .status(f.getCurrentStatus())
            .statusDisplay(f.getStatusDisplay())
            .delayMinutes(f.getDelayMinutes())
            .delayReason(f.getDelayReason())
            .cancellationReason(f.getCancellationReason())
            .terminal(f.getTerminal())
            .gate(f.getGate())
            .baggageBelt(f.getBaggageBelt())
            .progressPercentage(f.getProgressPercentage())
            .eventVersion(f.getEventVersion())
            .lastUpdatedAt(f.getLastUpdatedAt())
            .build();
    }
}
