package com.makemytour.hotel.service;

import com.makemytour.common.BadRequestException;
import com.makemytour.common.ResourceNotFoundException;
import com.makemytour.hotel.dto.HotelDtos.*;
import com.makemytour.hotel.entity.*;
import com.makemytour.hotel.repository.HotelRepository;
import com.makemytour.hotel.repository.HotelRoomAvailabilityRepository;
import com.makemytour.hotel.repository.HotelRoomTypeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.*;

@Service
@RequiredArgsConstructor
public class HotelSearchService {

    private final HotelRepository hotelRepository;
    private final HotelRoomTypeRepository roomTypeRepository;
    private final HotelRoomAvailabilityRepository availabilityRepository;

    public static final BigDecimal SERVICE_FEE_PER_BOOKING = new BigDecimal("199.00");

    public void validateStayParams(LocalDate checkIn, LocalDate checkOut, int rooms, int adults, int children) {
        if (checkIn == null || checkOut == null) {
            throw new BadRequestException("Check-in and check-out dates are required.");
        }
        if (checkIn.isBefore(LocalDate.now())) {
            throw new BadRequestException("Check-in date cannot be in the past.");
        }
        if (!checkOut.isAfter(checkIn)) {
            throw new BadRequestException("Check-out date must be after check-in date.");
        }
        if (rooms < 1 || rooms > 10) {
            throw new BadRequestException("Rooms must be between 1 and 10.");
        }
        if (adults < 1 || adults > 30) {
            throw new BadRequestException("At least 1 adult is required.");
        }
        if (children < 0 || children > 20) {
            throw new BadRequestException("Children count cannot be negative.");
        }
    }

    public int calculateNights(LocalDate checkIn, LocalDate checkOut) {
        return (int) ChronoUnit.DAYS.between(checkIn, checkOut);
    }

    @Transactional(readOnly = true)
    public List<String> getDestinations() {
        return hotelRepository.findDistinctDestinationCities();
    }

    @Transactional(readOnly = true)
    public List<HotelSearchResultDto> searchHotels(
        String destination,
        LocalDate checkIn,
        LocalDate checkOut,
        int rooms,
        int adults,
        int children,
        BigDecimal minPrice,
        BigDecimal maxPrice,
        String propertyType,
        Integer starRating,
        BigDecimal minRating,
        List<String> amenities,
        Boolean freeCancellation,
        Boolean breakfastIncluded,
        String sortBy
    ) {
        validateStayParams(checkIn, checkOut, rooms, adults, children);
        int nights = calculateNights(checkIn, checkOut);

        List<Hotel> candidates = hotelRepository.searchActiveByDestination(
            destination != null ? destination.trim() : null
        );

        List<Long> allCandidateRoomIds = candidates.stream()
            .flatMap(h -> h.getRoomTypes().stream())
            .filter(HotelRoomType::isActive)
            .map(HotelRoomType::getId)
            .toList();
        Map<Long, List<HotelRoomAvailability>> availByRoom = batchFetchAvailability(
            allCandidateRoomIds, checkIn, checkOut
        );

        List<HotelSearchResultDto> results = new ArrayList<>();
        for (Hotel h : candidates) {
            if (propertyType != null && !propertyType.isBlank()
                && !h.getPropertyType().equalsIgnoreCase(propertyType.trim())) {
                continue;
            }
            if (starRating != null && h.getStarRating() != starRating) {
                continue;
            }
            if (minRating != null && h.getGuestRating().compareTo(minRating) < 0) {
                continue;
            }
            if (Boolean.TRUE.equals(freeCancellation) && !h.isFreeCancellation()) {
                continue;
            }

            List<String> hotelAmenityNames = h.getAmenities().stream()
                .map(HotelAmenity::getAmenityName)
                .toList();

            if (amenities != null && !amenities.isEmpty()) {
                boolean hasAll = amenities.stream().allMatch(reqAm ->
                    hotelAmenityNames.stream().anyMatch(ha -> ha.equalsIgnoreCase(reqAm.trim()))
                );
                if (!hasAll) continue;
            }

            // Find eligible rooms with capacity and availability across all nights
            List<RoomTypeDto> eligibleRooms = h.getRoomTypes().stream()
                .filter(HotelRoomType::isActive)
                .filter(rt -> !Boolean.TRUE.equals(breakfastIncluded) || rt.isBreakfastIncluded())
                .filter(rt -> fitsGuests(rt, rooms, adults, children))
                .map(rt -> toRoomTypeDto(rt, h, checkIn, checkOut, nights, rooms, availByRoom.get(rt.getId())))
                .filter(RoomTypeDto::isBookable)
                .sorted(Comparator.comparing(RoomTypeDto::getEffectivePricePerNight))
                .toList();

            if (eligibleRooms.isEmpty()) {
                continue;
            }

            RoomTypeDto cheapest = eligibleRooms.get(0);
            BigDecimal nightPrice = cheapest.getEffectivePricePerNight();
            if (minPrice != null && nightPrice.compareTo(minPrice) < 0) {
                continue;
            }
            if (maxPrice != null && nightPrice.compareTo(maxPrice) > 0) {
                continue;
            }

            boolean anyBreakfast = eligibleRooms.stream().anyMatch(RoomTypeDto::isBreakfastIncluded);
            List<String> gallery = h.getImages().stream().map(HotelImage::getImageUrl).toList();

            results.add(HotelSearchResultDto.builder()
                .id(h.getId())
                .name(h.getName())
                .shortDescription(h.getDescription().length() > 140
                    ? h.getDescription().substring(0, 137) + "..."
                    : h.getDescription())
                .destinationCity(h.getDestinationCity())
                .locality(h.getLocality())
                .address(h.getAddress())
                .nearbyLandmark(h.getNearbyLandmark())
                .propertyType(h.getPropertyType())
                .starRating(h.getStarRating())
                .guestRating(h.getGuestRating())
                .ratingLabel(ratingLabel(h.getGuestRating()))
                .reviewCount(h.getReviewCount())
                .primaryImageUrl(h.getPrimaryImageUrl())
                .galleryImages(gallery)
                .amenities(hotelAmenityNames)
                .checkInTime(h.getCheckInTime())
                .checkOutTime(h.getCheckOutTime())
                .cancellationPolicy(h.getCancellationPolicy())
                .freeCancellation(h.isFreeCancellation())
                .breakfastIncluded(anyBreakfast)
                .offerText(h.getOfferText())
                .offerDiscountPercent(h.getOfferDiscountPercent())
                .startingRoomCategory(cheapest.getRoomName())
                .startingPricePerNight(cheapest.getPricePerNight())
                .discountedPricePerNight(cheapest.getEffectivePricePerNight())
                .taxesAndFeesPerNight(cheapest.getTaxesPerNight())
                .totalStayPrice(cheapest.getTotalStayPrice())
                .nights(nights)
                .availableRooms(cheapest.getAvailableRoomsForStay())
                .build());
        }

        Comparator<HotelSearchResultDto> comp = switch (sortBy != null ? sortBy.toLowerCase() : "recommended") {
            case "price_asc" -> Comparator.comparing(HotelSearchResultDto::getDiscountedPricePerNight);
            case "price_desc" -> Comparator.comparing(HotelSearchResultDto::getDiscountedPricePerNight).reversed();
            case "rating_desc" -> Comparator.comparing(HotelSearchResultDto::getGuestRating).reversed();
            case "star_desc" -> Comparator.comparing(HotelSearchResultDto::getStarRating).reversed()
                .thenComparing(HotelSearchResultDto::getGuestRating).reversed();
            default -> Comparator.comparing(HotelSearchResultDto::getGuestRating).reversed()
                .thenComparing(HotelSearchResultDto::getReviewCount).reversed();
        };

        return results.stream().sorted(comp).toList();
    }

    @Transactional(readOnly = true)
    public HotelDetailsDto getHotelDetails(
        Long hotelId, LocalDate checkIn, LocalDate checkOut, int rooms, int adults, int children
    ) {
        validateStayParams(checkIn, checkOut, rooms, adults, children);
        int nights = calculateNights(checkIn, checkOut);
        Hotel h = hotelRepository.findById(hotelId)
            .filter(Hotel::isActive)
            .orElseThrow(() -> new ResourceNotFoundException("Hotel not found: " + hotelId));

        List<HotelRoomType> activeRooms = h.getRoomTypes().stream()
            .filter(HotelRoomType::isActive)
            .toList();
        Map<Long, List<HotelRoomAvailability>> availByRoom = batchFetchAvailability(
            activeRooms.stream().map(HotelRoomType::getId).toList(), checkIn, checkOut
        );

        List<RoomTypeDto> roomDtos = activeRooms.stream()
            .map(rt -> toRoomTypeDto(rt, h, checkIn, checkOut, nights, rooms, availByRoom.get(rt.getId())))
            .sorted(Comparator.comparing(RoomTypeDto::getPricePerNight))
            .toList();

        return HotelDetailsDto.builder()
            .id(h.getId())
            .name(h.getName())
            .description(h.getDescription())
            .destinationCity(h.getDestinationCity())
            .locality(h.getLocality())
            .address(h.getAddress())
            .nearbyLandmark(h.getNearbyLandmark())
            .propertyType(h.getPropertyType())
            .starRating(h.getStarRating())
            .guestRating(h.getGuestRating())
            .ratingLabel(ratingLabel(h.getGuestRating()))
            .reviewCount(h.getReviewCount())
            .primaryImageUrl(h.getPrimaryImageUrl())
            .galleryImages(h.getImages().stream().map(HotelImage::getImageUrl).toList())
            .amenities(h.getAmenities().stream().map(HotelAmenity::getAmenityName).toList())
            .checkInTime(h.getCheckInTime())
            .checkOutTime(h.getCheckOutTime())
            .cancellationPolicy(h.getCancellationPolicy())
            .freeCancellation(h.isFreeCancellation())
            .offerText(h.getOfferText())
            .offerDiscountPercent(h.getOfferDiscountPercent())
            .checkIn(checkIn)
            .checkOut(checkOut)
            .nights(nights)
            .rooms(rooms)
            .adults(adults)
            .children(children)
            .roomTypes(roomDtos)
            .build();
    }

    @Transactional(readOnly = true)
    public List<RoomTypeDto> getHotelRooms(Long hotelId, LocalDate checkIn, LocalDate checkOut, int rooms) {
        validateStayParams(checkIn, checkOut, rooms, 1, 0);
        int nights = calculateNights(checkIn, checkOut);
        Hotel h = hotelRepository.findById(hotelId)
            .filter(Hotel::isActive)
            .orElseThrow(() -> new ResourceNotFoundException("Hotel not found: " + hotelId));
        List<HotelRoomType> activeRooms = roomTypeRepository.findByHotelIdAndActiveTrueOrderByPricePerNightAsc(hotelId);
        Map<Long, List<HotelRoomAvailability>> availByRoom = batchFetchAvailability(
            activeRooms.stream().map(HotelRoomType::getId).toList(), checkIn, checkOut
        );
        return activeRooms.stream()
            .map(rt -> toRoomTypeDto(rt, h, checkIn, checkOut, nights, rooms, availByRoom.get(rt.getId())))
            .toList();
    }

    @Transactional(readOnly = true)
    public RoomAvailabilityDto checkRoomAvailability(Long roomTypeId, LocalDate checkIn, LocalDate checkOut, int rooms) {
        validateStayParams(checkIn, checkOut, rooms, 1, 0);
        int nights = calculateNights(checkIn, checkOut);
        HotelRoomType rt = roomTypeRepository.findById(roomTypeId)
            .filter(HotelRoomType::isActive)
            .orElseThrow(() -> new ResourceNotFoundException("Room type not found: " + roomTypeId));

        int minAvail = computeMinAvailableRooms(rt, checkIn, checkOut, nights);
        boolean ok = minAvail >= rooms;
        return RoomAvailabilityDto.builder()
            .roomTypeId(roomTypeId)
            .checkIn(checkIn)
            .checkOut(checkOut)
            .nights(nights)
            .requestedRooms(rooms)
            .minAvailableRooms(minAvail)
            .available(ok)
            .averagePricePerNight(rt.getPricePerNight())
            .message(ok
                ? minAvail + " room(s) available for all " + nights + " night(s)."
                : "Only " + minAvail + " room(s) available for the selected dates.")
            .build();
    }

    public boolean fitsGuests(HotelRoomType rt, int rooms, int adults, int children) {
        int maxAdultsCap = rt.getMaxAdults() * rooms;
        int maxTotalCap = (rt.getMaxAdults() + rt.getMaxChildren()) * rooms;
        return adults <= maxAdultsCap && (adults + children) <= maxTotalCap;
    }

    public int computeMinAvailableRooms(HotelRoomType rt, LocalDate checkIn, LocalDate checkOut, int nights) {
        List<HotelRoomAvailability> rows = availabilityRepository.findForStay(rt.getId(), checkIn, checkOut);
        return computeMinAvailableRoomsFromRows(rt, checkIn, nights, rows);
    }

    private int computeMinAvailableRoomsFromRows(
        HotelRoomType rt, LocalDate checkIn, int nights, List<HotelRoomAvailability> rows
    ) {
        if (rows == null || rows.isEmpty()) {
            return rt.getTotalInventory();
        }
        Map<LocalDate, Integer> map = new HashMap<>();
        for (HotelRoomAvailability row : rows) {
            map.put(row.getAvailabilityDate(), row.getAvailableRooms());
        }
        int min = Integer.MAX_VALUE;
        for (int i = 0; i < nights; i++) {
            LocalDate d = checkIn.plusDays(i);
            int avail = map.getOrDefault(d, rt.getTotalInventory());
            if (avail < min) min = avail;
        }
        return min == Integer.MAX_VALUE ? 0 : Math.max(0, min);
    }

    private Map<Long, List<HotelRoomAvailability>> batchFetchAvailability(
        List<Long> roomTypeIds, LocalDate checkIn, LocalDate checkOut
    ) {
        if (roomTypeIds == null || roomTypeIds.isEmpty()) {
            return Map.of();
        }
        List<HotelRoomAvailability> rows = availabilityRepository.findForStayByRoomIds(roomTypeIds, checkIn, checkOut);
        Map<Long, List<HotelRoomAvailability>> grouped = new HashMap<>();
        for (HotelRoomAvailability row : rows) {
            grouped.computeIfAbsent(row.getRoomType().getId(), k -> new ArrayList<>()).add(row);
        }
        return grouped;
    }

    public BigDecimal gstRateForNightlyRate(BigDecimal effectiveNightly) {
        return effectiveNightly.compareTo(new BigDecimal("7500.00")) > 0
            ? new BigDecimal("18.00")
            : new BigDecimal("12.00");
    }

    private RoomTypeDto toRoomTypeDto(
        HotelRoomType rt, Hotel h, LocalDate checkIn, LocalDate checkOut, int nights, int rooms,
        List<HotelRoomAvailability> prefetchedRows
    ) {
        int minAvail = prefetchedRows != null
            ? computeMinAvailableRoomsFromRows(rt, checkIn, nights, prefetchedRows)
            : computeMinAvailableRoomsFromRows(rt, checkIn, nights, List.of());
        BigDecimal offerPct = h.getOfferDiscountPercent() != null ? h.getOfferDiscountPercent() : BigDecimal.ZERO;
        BigDecimal nightDiscount = rt.getPricePerNight()
            .multiply(offerPct)
            .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
        BigDecimal effectiveNight = rt.getPricePerNight().subtract(nightDiscount).max(BigDecimal.ZERO);
        BigDecimal gstRate = gstRateForNightlyRate(effectiveNight);
        BigDecimal taxesPerNight = effectiveNight.multiply(gstRate)
            .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);

        BigDecimal baseStay = effectiveNight.multiply(BigDecimal.valueOf((long) nights * rooms));
        BigDecimal stayTaxes = baseStay.multiply(gstRate).divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
        BigDecimal totalStay = baseStay.add(stayTaxes).add(SERVICE_FEE_PER_BOOKING).setScale(2, RoundingMode.HALF_UP);

        List<RoomImageDto> roomImgs = rt.getRoomImages() == null ? List.of() : rt.getRoomImages().stream()
            .map(img -> RoomImageDto.builder()
                .id(img.getId())
                .imageUrl(img.getImageUrl())
                .caption(img.getCaption())
                .build())
            .toList();
        List<String> roomAmenities = rt.getRoomAmenities() == null ? List.of() : rt.getRoomAmenities().stream()
            .map(HotelRoomAmenity::getAmenityName)
            .toList();

        return RoomTypeDto.builder()
            .id(rt.getId())
            .hotelId(h.getId())
            .roomName(rt.getRoomName())
            .roomCategory(rt.getRoomCategory())
            .description(rt.getDescription())
            .maxAdults(rt.getMaxAdults())
            .maxChildren(rt.getMaxChildren())
            .bedConfiguration(rt.getBedConfiguration())
            .roomSizeSqft(rt.getRoomSizeSqft())
            .roomView(rt.getRoomView())
            .mealPlan(rt.getMealPlan())
            .breakfastIncluded(rt.isBreakfastIncluded())
            .pricePerNight(rt.getPricePerNight())
            .effectivePricePerNight(effectiveNight)
            .taxesPerNight(taxesPerNight)
            .baseStayAmount(baseStay.setScale(2, RoundingMode.HALF_UP))
            .taxesForStay(stayTaxes.setScale(2, RoundingMode.HALF_UP))
            .serviceFee(SERVICE_FEE_PER_BOOKING)
            .totalStayPrice(totalStay)
            .totalInventory(rt.getTotalInventory())
            .availableRoomsForStay(minAvail)
            .bookable(minAvail >= rooms)
            .imageUrl(rt.getImageUrl() != null ? rt.getImageUrl() : h.getPrimaryImageUrl())
            .roomImages(roomImgs)
            .amenities(roomAmenities)
            .build();
    }

    private String ratingLabel(BigDecimal rating) {
        if (rating.compareTo(new BigDecimal("4.5")) >= 0) return "Exceptional";
        if (rating.compareTo(new BigDecimal("4.2")) >= 0) return "Excellent";
        if (rating.compareTo(new BigDecimal("3.8")) >= 0) return "Very Good";
        return "Good";
    }
}
