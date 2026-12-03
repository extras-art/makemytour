package com.makemytour.recommendation.service;

import com.makemytour.flight.Flight;
import com.makemytour.flight.FlightRepository;
import com.makemytour.flightstatus.enums.FlightStatusEnum;
import com.makemytour.hotel.entity.Hotel;
import com.makemytour.hotel.entity.HotelRoomType;
import com.makemytour.hotel.repository.HotelRepository;
import com.makemytour.pricing.dto.PricingDtos.PriceBreakdownDto;
import com.makemytour.pricing.entity.HolidayCalendar;
import com.makemytour.pricing.entity.PricingRule;
import com.makemytour.pricing.repository.HolidayCalendarRepository;
import com.makemytour.pricing.service.DynamicPricingService;
import com.makemytour.recommendation.dto.RecommendationDtos.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
public class RecommendationService {

    private final HotelRepository hotelRepository;
    private final FlightRepository flightRepository;
    private final DynamicPricingService dynamicPricingService;
    private final HolidayCalendarRepository holidayRepository;

    private static final List<PopularDestinationDto> POPULAR_DESTINATIONS = List.of(
        PopularDestinationDto.builder()
            .name("Goa")
            .searchQuery("Goa")
            .imageUrl("https://images.unsplash.com/photo-1720070143795-52e5f5ed7eaf?auto=format&fit=crop&w=1200")
            .shortDescription("Golden beaches, coastal shacks and vibrant sunset promenades.")
            .reason("Popular for its beaches, nightlife and coastal experiences.")
            .build(),
        PopularDestinationDto.builder()
            .name("Bali")
            .searchQuery("Goa")
            .imageUrl("https://images.unsplash.com/photo-1791537633218-fe2b84ef66b9?auto=format&fit=crop&w=1200")
            .shortDescription("Tropical coastal escapes, lush villas and serene island resorts.")
            .reason("Known for tropical beaches, island experiences and scenic resorts.")
            .build(),
        PopularDestinationDto.builder()
            .name("Jaipur")
            .searchQuery("Jaipur")
            .imageUrl("https://images.unsplash.com/photo-1701421016474-09b19faa9f77?auto=format&fit=crop&w=1200")
            .shortDescription("Sandstone palaces, royal courtyards and lively heritage bazaars.")
            .reason("Recommended for its forts, palaces and rich cultural heritage.")
            .build(),
        PopularDestinationDto.builder()
            .name("Manali")
            .searchQuery("Manali")
            .imageUrl("https://images.unsplash.com/photo-1690708186073-17037cd66467?auto=format&fit=crop&w=1200")
            .shortDescription("Pine-covered Himalayan valleys, mountain cafes and alpine trails.")
            .reason("A popular mountain destination known for scenic landscapes.")
            .build(),
        PopularDestinationDto.builder()
            .name("Udaipur")
            .searchQuery("Udaipur")
            .imageUrl("https://images.unsplash.com/photo-1767158597961-bd58dccc16bd?auto=format&fit=crop&w=1200")
            .shortDescription("Tranquil lakes, marble palaces and panoramic Aravalli sunsets.")
            .reason("Known for beautiful lakes, heritage hotels and romantic experiences.")
            .build(),
        PopularDestinationDto.builder()
            .name("Kerala")
            .searchQuery("Kochi")
            .imageUrl("https://images.unsplash.com/photo-1759387758817-1a1861261963?auto=format&fit=crop&w=1200")
            .shortDescription("Serene backwaters, coconut lagoons and rejuvenating spa stays.")
            .reason("Popular for its backwaters, greenery and relaxing nature stays.")
            .build(),
        PopularDestinationDto.builder()
            .name("Mumbai")
            .searchQuery("Mumbai")
            .imageUrl("https://images.unsplash.com/photo-1679988555665-b1686f1b3eb7?auto=format&fit=crop&w=1200")
            .shortDescription("Bustling coastal metropolis with sea-facing drives and fine dining.")
            .reason("A vibrant destination for shopping, food and city experiences.")
            .build(),
        PopularDestinationDto.builder()
            .name("Kochi")
            .searchQuery("Kochi")
            .imageUrl("https://images.unsplash.com/photo-1759387758419-29b22e9f5546?auto=format&fit=crop&w=1200")
            .shortDescription("Historic harbourfront, spice markets and backwater cruises.")
            .reason("Known for its coastal charm, heritage and cultural attractions.")
            .build()
    );

    @Transactional(readOnly = true)
    public RecommendationsResponseDto getGeneralRecommendations() {
        List<RecommendedHotelDto> hotels = hotelRepository.findByActiveTrueOrderByGuestRatingDesc().stream()
            .filter(h -> h.getRoomTypes().stream().anyMatch(HotelRoomType::isActive))
            .limit(8)
            .map(this::toRecommendedHotel)
            .toList();

        LocalDateTime now = LocalDateTime.now();
        PricingRule activeRule = dynamicPricingService.getActiveRule();
        List<HolidayCalendar> allHolidays = activeRule.isForceHolidayMode()
            ? List.of()
            : holidayRepository.findAll();

        List<RecommendedFlightDto> flights = flightRepository.findAll().stream()
            .filter(f -> f.getAvailableSeats() > 0)
            .filter(f -> f.getCurrentStatus() != FlightStatusEnum.CANCELLED)
            .filter(f -> f.getScheduledDeparture() != null && f.getScheduledDeparture().isAfter(now))
            .sorted(Comparator.comparing(Flight::getScheduledDeparture))
            .limit(8)
            .map(f -> toRecommendedFlight(f, activeRule, allHolidays))
            .toList();

        return RecommendationsResponseDto.builder()
            .hotels(hotels)
            .destinations(POPULAR_DESTINATIONS)
            .flights(flights)
            .build();
    }

    private RecommendedHotelDto toRecommendedHotel(Hotel h) {
        BigDecimal minNightly = h.getRoomTypes().stream()
            .filter(HotelRoomType::isActive)
            .map(HotelRoomType::getPricePerNight)
            .min(BigDecimal::compareTo)
            .orElse(BigDecimal.ZERO);

        BigDecimal offerPct = h.getOfferDiscountPercent() != null ? h.getOfferDiscountPercent() : BigDecimal.ZERO;
        BigDecimal effectivePrice = minNightly.subtract(
            minNightly.multiply(offerPct).divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP)
        ).max(BigDecimal.ZERO);

        String shortDesc = h.getDescription().length() > 110
            ? h.getDescription().substring(0, 107) + "..."
            : h.getDescription();

        return RecommendedHotelDto.builder()
            .id(h.getId())
            .name(h.getName())
            .location(h.getLocality() + ", " + h.getDestinationCity())
            .propertyType(h.getPropertyType())
            .guestRating(h.getGuestRating())
            .pricePerNight(effectivePrice)
            .shortDescription(shortDesc)
            .imageUrl(h.getPrimaryImageUrl())
            .reason(hotelReasonFor(h))
            .build();
    }

    private String hotelReasonFor(Hotel h) {
        String pt = h.getPropertyType() != null ? h.getPropertyType() : "";
        return switch (pt) {
            case "Beach Resort" -> "A popular choice for travellers looking for a relaxing beach holiday.";
            case "Luxury Resort" -> "A great option for travellers looking for a premium stay.";
            case "Boutique Hotel" -> "Recommended for its distinctive charm, guest rating and comfortable accommodation.";
            case "Villa & Serviced Apartment" -> "Offers convenient amenities and spacious accommodation options.";
            case "Budget Hotel" -> "Recommended for its location, clean rooms and overall value.";
            default -> "Recommended for its excellent guest rating and comfortable accommodation.";
        };
    }

    private RecommendedFlightDto toRecommendedFlight(
        Flight f,
        PricingRule rule,
        List<HolidayCalendar> holidays
    ) {
        PriceBreakdownDto breakdown = dynamicPricingService.calculateBreakdown(f, "ECONOMY", rule, holidays);
        return RecommendedFlightDto.builder()
            .id(f.getId())
            .airline(f.getAirline())
            .flightNumber(f.getFlightNumber())
            .originCity(f.getOriginCity())
            .originCode(f.getOriginCode())
            .destinationCity(f.getDestinationCity())
            .destinationCode(f.getDestinationCode())
            .scheduledDeparture(f.getScheduledDeparture())
            .scheduledArrival(f.getScheduledArrival())
            .durationMinutes(f.getDurationMinutes())
            .fare(breakdown.getCurrentFare())
            .availableSeats(f.getAvailableSeats())
            .build();
    }
}
