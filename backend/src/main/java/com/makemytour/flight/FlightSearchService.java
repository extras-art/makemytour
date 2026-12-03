package com.makemytour.flight;

import com.makemytour.common.BadRequestException;
import com.makemytour.common.ResourceNotFoundException;
import com.makemytour.pricing.dto.PricingDtos.PriceBreakdownDto;
import com.makemytour.pricing.entity.HolidayCalendar;
import com.makemytour.pricing.entity.PricingRule;
import com.makemytour.pricing.repository.HolidayCalendarRepository;
import com.makemytour.pricing.service.DynamicPricingService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class FlightSearchService {

    private final FlightRepository flightRepository;
    private final DynamicPricingService dynamicPricingService;
    private final HolidayCalendarRepository holidayRepository;

    public FlightSearchService(
        FlightRepository flightRepository,
        DynamicPricingService dynamicPricingService,
        HolidayCalendarRepository holidayRepository
    ) {
        this.flightRepository = flightRepository;
        this.dynamicPricingService = dynamicPricingService;
        this.holidayRepository = holidayRepository;
    }

    @Transactional(readOnly = true)
    public List<FlightSearchResultDto> searchFlights(
        String origin,
        String destination,
        LocalDate departureDate,
        int passengers,
        String cabinClass,
        String sortBy,
        String sortDir
    ) {
        if (passengers < 1 || passengers > 9) {
            throw new BadRequestException("Travellers must be between 1 and 9.");
        }
        String normOrigin = origin != null ? origin.trim() : "";
        String normDest = destination != null ? destination.trim() : "";
        if (!normOrigin.isEmpty() && normOrigin.equalsIgnoreCase(normDest)) {
            throw new BadRequestException("Origin and destination cannot be the same.");
        }

        LocalDateTime start = departureDate != null ? departureDate.atStartOfDay() : null;
        LocalDateTime end = departureDate != null ? departureDate.plusDays(1).atStartOfDay() : null;

        String normCabin = dynamicPricingService.normalizeCabin(cabinClass);
        List<Flight> matches = flightRepository.searchInventory(normOrigin, normDest, start, end, passengers);
        PricingRule activeRule = dynamicPricingService.getActiveRule();
        List<HolidayCalendar> allHolidays = activeRule.isForceHolidayMode()
            ? List.of()
            : holidayRepository.findAll();

        return matches.stream()
            .filter(f -> f.getCabinClasses() == null || f.getCabinClasses().contains(normCabin))
            .map(f -> toSearchDto(f, normCabin, activeRule, allHolidays))
            .sorted(buildComparator(sortBy, sortDir))
            .toList();
    }

    @Transactional(readOnly = true)
    public FlightSearchResultDto getFlightById(Long id, String cabinClass) {
        Flight flight = flightRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Flight not found with id: " + id));
        String normCabin = dynamicPricingService.normalizeCabin(cabinClass);
        return toSearchDto(flight, normCabin, null, null);
    }

    @Transactional(readOnly = true)
    public List<Map<String, String>> getAvailableAirports() {
        Map<String, String> cityByCode = new TreeMap<>();
        for (Flight f : flightRepository.findAll()) {
            if (f.getOriginCode() != null && f.getOriginCity() != null) {
                cityByCode.putIfAbsent(f.getOriginCode(), f.getOriginCity());
            }
            if (f.getDestinationCode() != null && f.getDestinationCity() != null) {
                cityByCode.putIfAbsent(f.getDestinationCode(), f.getDestinationCity());
            }
        }
        List<Map<String, String>> airports = new ArrayList<>();
        cityByCode.forEach((code, city) -> airports.add(Map.of("code", code, "city", city)));
        return airports;
    }

    private Comparator<FlightSearchResultDto> buildComparator(String sortBy, String sortDir) {
        Comparator<FlightSearchResultDto> cmp = switch (sortBy != null ? sortBy.toLowerCase() : "price") {
            case "departure" -> Comparator.comparing(FlightSearchResultDto::getScheduledDeparture);
            case "duration" -> Comparator.comparingInt(FlightSearchResultDto::getDurationMinutes);
            default -> Comparator.comparing(FlightSearchResultDto::getPrice);
        };
        if ("desc".equalsIgnoreCase(sortDir)) {
            cmp = cmp.reversed();
        }
        return cmp;
    }

    private FlightSearchResultDto toSearchDto(
        Flight f,
        String cabinClass,
        PricingRule rule,
        List<HolidayCalendar> holidays
    ) {
        PriceBreakdownDto breakdown = rule != null
            ? dynamicPricingService.calculateBreakdown(f, cabinClass, rule, holidays)
            : dynamicPricingService.calculateBreakdown(f, cabinClass);
        String reason = breakdown.getFactors().isEmpty()
            ? "Normal demand"
            : breakdown.getFactors().get(0).getReason();

        return FlightSearchResultDto.builder()
            .id(f.getId())
            .flightNumber(f.getFlightNumber())
            .airline(f.getAirline())
            .originCity(f.getOriginCity())
            .originCode(f.getOriginCode())
            .destinationCity(f.getDestinationCity())
            .destinationCode(f.getDestinationCode())
            .scheduledDeparture(f.getScheduledDeparture())
            .scheduledArrival(f.getScheduledArrival())
            .durationMinutes(f.getDurationMinutes())
            .originalFare(breakdown.getBaseFare())
            .price(breakdown.getCurrentFare())
            .priceChangePercent(breakdown.getPriceChangePercent())
            .pricingReason(reason)
            .cabinClass(cabinClass)
            .availableSeats(f.getAvailableSeats())
            .status(f.getCurrentStatus())
            .statusDisplay(f.getStatusDisplay())
            .terminal(f.getTerminal())
            .gate(f.getGate())
            .build();
    }
}
