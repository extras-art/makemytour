package com.makemytour.hotel.config;

import com.makemytour.hotel.entity.*;
import com.makemytour.hotel.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

@Component
@Order(25)
@RequiredArgsConstructor
public class HotelRoomSeeder implements CommandLineRunner {

    // Supplied demonstration room images ONLY
    public static final String DEMO_ROOM_IMG_1 =
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQjPEsgz9l1NHLNqXHI5u0oSFTkJwLyoMnu6kVhMSP_4OYB16jRt7K9vM08&s=10";
    public static final String DEMO_ROOM_IMG_2 =
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRYdRqz-n7nsCZebjjRlQPSoCVb0kqTB42WvMXjxDRYACrLxglxZDy_BvA&s=10";
    public static final String DEMO_ROOM_IMG_3 =
        "https://i.pinimg.com/236x/c9/56/67/c95667519b762bb26b37847f44faf08d.jpg";

    private static final List<String> DEMO_IMAGES = List.of(
        DEMO_ROOM_IMG_1,
        DEMO_ROOM_IMG_2,
        DEMO_ROOM_IMG_3
    );

    private final HotelRepository hotelRepository;
    private final HotelRoomTypeRepository roomTypeRepository;
    private final HotelRoomImageRepository roomImageRepository;
    private final HotelRoomAmenityRepository roomAmenityRepository;
    private final HotelRoomAvailabilityRepository availabilityRepository;

    @Override
    @Transactional
    public void run(String... args) {
        List<Hotel> hotels = hotelRepository.findAll();
        if (hotels.isEmpty()) {
            return;
        }

        for (int hIdx = 0; hIdx < hotels.size(); hIdx++) {
            Hotel hotel = hotels.get(hIdx);
            List<HotelRoomType> rooms = new ArrayList<>(roomTypeRepository.findByHotelIdAndActiveTrueOrderByPricePerNightAsc(hotel.getId()));

            // Add 1-2 complementary room categories for hotels with only 2 room types so upgrades & comparisons are rich
            if (rooms.size() == 2) {
                rooms.addAll(createComplementaryRooms(hotel, rooms));
            }

            for (int rIdx = 0; rIdx < rooms.size(); rIdx++) {
                HotelRoomType rt = rooms.get(rIdx);
                String category = inferCategory(rt.getRoomName());
                rt.setRoomCategory(category);
                if (rt.getRoomSizeSqft() == 280) {
                    rt.setRoomSizeSqft(sizeForCategory(category));
                }
                rt.setRoomView(inferView(hotel, rt, category));
                rt.setImageUrl(DEMO_IMAGES.get((hIdx + rIdx) % DEMO_IMAGES.size()));
                roomTypeRepository.save(rt);

                if (roomImageRepository.findByRoomTypeIdOrderByDisplayOrderAsc(rt.getId()).isEmpty()) {
                    seedImagesForRoom(rt, hIdx + rIdx);
                }
                if (roomAmenityRepository.findByRoomTypeId(rt.getId()).isEmpty()) {
                    seedAmenitiesForRoom(hotel, rt, category);
                }
            }

            // Seed realistic limited availability & one sold-out demonstration date idempotently
            seedDemoAvailability(rooms, hIdx);
        }
    }

    private List<HotelRoomType> createComplementaryRooms(Hotel hotel, List<HotelRoomType> existing) {
        List<HotelRoomType> added = new ArrayList<>();
        boolean hasStandard = existing.stream().anyMatch(r -> "STANDARD".equals(inferCategory(r.getRoomName())));
        boolean hasDeluxe = existing.stream().anyMatch(r -> "DELUXE".equals(inferCategory(r.getRoomName())));
        boolean hasPremium = existing.stream().anyMatch(r -> "PREMIUM".equals(inferCategory(r.getRoomName())));
        boolean hasSuite = existing.stream().anyMatch(r -> "SUITE".equals(inferCategory(r.getRoomName())));

        BigDecimal minPrice = existing.stream().map(HotelRoomType::getPricePerNight).min(BigDecimal::compareTo).orElse(new BigDecimal("3500.00"));
        BigDecimal maxPrice = existing.stream().map(HotelRoomType::getPricePerNight).max(BigDecimal::compareTo).orElse(new BigDecimal("7000.00"));

        if (!hasStandard) {
            added.add(roomTypeRepository.save(HotelRoomType.builder()
                .hotel(hotel)
                .roomName("Standard Room")
                .roomCategory("STANDARD")
                .description("Comfortable air-conditioned room with modern bath, work desk, and essentials.")
                .maxAdults(2)
                .maxChildren(1)
                .bedConfiguration("1 Queen Bed")
                .roomSizeSqft(250)
                .roomView("City View")
                .mealPlan("Room Only")
                .breakfastIncluded(false)
                .pricePerNight(minPrice.multiply(new BigDecimal("0.82")).max(new BigDecimal("2100.00")))
                .totalInventory(10)
                .imageUrl(DEMO_ROOM_IMG_1)
                .active(true)
                .build()));
        } else if (!hasDeluxe) {
            added.add(roomTypeRepository.save(HotelRoomType.builder()
                .hotel(hotel)
                .roomName("Deluxe Room")
                .roomCategory("DELUXE")
                .description("Spacious upgraded room with seating nook, wardrobe, and complimentary breakfast.")
                .maxAdults(2)
                .maxChildren(1)
                .bedConfiguration("1 King Bed")
                .roomSizeSqft(340)
                .roomView(defaultHotelView(hotel))
                .mealPlan("Breakfast Included")
                .breakfastIncluded(true)
                .pricePerNight(minPrice.add(new BigDecimal("950.00")))
                .totalInventory(6)
                .imageUrl(DEMO_ROOM_IMG_2)
                .active(true)
                .build()));
        }

        if (!hasPremium && added.size() < 2) {
            added.add(roomTypeRepository.save(HotelRoomType.builder()
                .hotel(hotel)
                .roomName("Premium Room")
                .roomCategory("PREMIUM")
                .description("Upper-floor room with private balcony, mini bar, and curated lounge privileges.")
                .maxAdults(3)
                .maxChildren(1)
                .bedConfiguration("1 King Bed")
                .roomSizeSqft(410)
                .roomView(defaultHotelView(hotel))
                .mealPlan("Breakfast Included")
                .breakfastIncluded(true)
                .pricePerNight(minPrice.add(new BigDecimal("1900.00")))
                .totalInventory(4)
                .imageUrl(DEMO_ROOM_IMG_2)
                .active(true)
                .build()));
        }

        if (!hasSuite && hotel.getStarRating() >= 4 && added.size() < 2) {
            added.add(roomTypeRepository.save(HotelRoomType.builder()
                .hotel(hotel)
                .roomName("Executive Suite")
                .roomCategory("SUITE")
                .description("Expansive suite with separate living area, balcony, and VIP room service.")
                .maxAdults(3)
                .maxChildren(2)
                .bedConfiguration("1 King Bed + Sofa")
                .roomSizeSqft(580)
                .roomView(defaultHotelView(hotel))
                .mealPlan("Breakfast & Dinner")
                .breakfastIncluded(true)
                .pricePerNight(maxPrice.add(new BigDecimal("2600.00")))
                .totalInventory(3)
                .imageUrl(DEMO_ROOM_IMG_3)
                .active(true)
                .build()));
        }
        return added;
    }

    private void seedImagesForRoom(HotelRoomType rt, int offset) {
        List<String> captions = List.of(
            "3D-Inspired Interior Overview",
            "Bedroom & Seating Perspective",
            "Layout & Ensuite Preview"
        );
        List<HotelRoomImage> imgs = new ArrayList<>();
        for (int i = 0; i < DEMO_IMAGES.size(); i++) {
            imgs.add(HotelRoomImage.builder()
                .roomType(rt)
                .imageUrl(DEMO_IMAGES.get((offset + i) % DEMO_IMAGES.size()))
                .caption(captions.get(i))
                .displayOrder(i)
                .build());
        }
        roomImageRepository.saveAll(imgs);
    }

    private void seedAmenitiesForRoom(Hotel hotel, HotelRoomType rt, String category) {
        List<String> list = new ArrayList<>();
        list.add("Free Wi-Fi");
        list.add("Air Conditioning");
        list.add("Television");
        list.add("Attached Bathroom");
        list.add("Wardrobe");

        if (!"STANDARD".equals(category)) {
            list.add("Work Desk");
            list.add("Room Service");
        }
        if ("PREMIUM".equals(category) || "SUITE".equals(category) || "FAMILY".equals(category)) {
            list.add("Balcony");
            list.add("Mini Bar");
        }
        if (rt.isBreakfastIncluded()) {
            list.add("Complimentary Breakfast");
        }
        boolean hasPool = hotel.getAmenities().stream()
            .anyMatch(a -> a.getAmenityName().toLowerCase(Locale.ROOT).contains("pool"));
        if (hasPool && !"STANDARD".equals(category)) {
            list.add("Swimming Pool Access");
        }
        list.add(rt.getRoomView());

        List<HotelRoomAmenity> entities = list.stream()
            .distinct()
            .map(name -> HotelRoomAmenity.builder().roomType(rt).amenityName(name).build())
            .toList();
        roomAmenityRepository.saveAll(entities);
    }

    private void seedDemoAvailability(List<HotelRoomType> rooms, int hotelIndex) {
        LocalDate today = LocalDate.now();
        for (int i = 0; i < rooms.size(); i++) {
            HotelRoomType rt = rooms.get(i);
            // Limited availability (1-2 rooms) on upgraded/premium/suite rooms for tomorrow & +2 days
            if (i >= 1) {
                for (int d = 1; d <= 2; d++) {
                    LocalDate date = today.plusDays(d);
                    if (availabilityRepository.findByRoomTypeIdAndAvailabilityDate(rt.getId(), date).isEmpty()) {
                        int avail = (i == rooms.size() - 1) ? 1 : 2;
                        availabilityRepository.save(HotelRoomAvailability.builder()
                            .roomType(rt)
                            .availabilityDate(date)
                            .availableRooms(Math.min(avail, rt.getTotalInventory()))
                            .build());
                    }
                }
            }
            // Sold-out demonstration date (+5 days) on the last room category for alternate hotels
            if (i == rooms.size() - 1 && hotelIndex % 2 == 0) {
                LocalDate soldOutDate = today.plusDays(5);
                if (availabilityRepository.findByRoomTypeIdAndAvailabilityDate(rt.getId(), soldOutDate).isEmpty()) {
                    availabilityRepository.save(HotelRoomAvailability.builder()
                        .roomType(rt)
                        .availabilityDate(soldOutDate)
                        .availableRooms(0)
                        .build());
                }
            }
        }
    }

    private String inferCategory(String roomName) {
        String lower = roomName.toLowerCase(Locale.ROOT);
        if (lower.contains("family") || lower.contains("villa") || lower.contains("two-bedroom")) return "FAMILY";
        if (lower.contains("suite")) return "SUITE";
        if (lower.contains("premium") || lower.contains("sea breeze") || lower.contains("sea view")) return "PREMIUM";
        if (lower.contains("deluxe")) return "DELUXE";
        return "STANDARD";
    }

    private int sizeForCategory(String category) {
        return switch (category) {
            case "DELUXE" -> 340;
            case "PREMIUM" -> 420;
            case "SUITE" -> 580;
            case "FAMILY" -> 620;
            default -> 260;
        };
    }

    private String inferView(Hotel hotel, HotelRoomType rt, String category) {
        String combined = (rt.getRoomName() + " " + rt.getDescription()).toLowerCase(Locale.ROOT);
        if (combined.contains("sea") || combined.contains("ocean")) return "Sea View";
        if (combined.contains("mountain") || combined.contains("valley")) return "Mountain View";
        if (combined.contains("garden") || combined.contains("palm")) return "Garden View";
        if (combined.contains("pool")) return "Garden View";
        if ("STANDARD".equals(category)) return "City View";
        return defaultHotelView(hotel);
    }

    private String defaultHotelView(Hotel hotel) {
        String city = hotel.getDestinationCity().toLowerCase(Locale.ROOT);
        if (city.contains("goa") || city.contains("kochi")) return "Sea View";
        if (city.contains("manali") || city.contains("shimla")) return "Mountain View";
        if (city.contains("udaipur") || city.contains("jaipur")) return "Garden View";
        return "City View";
    }
}
