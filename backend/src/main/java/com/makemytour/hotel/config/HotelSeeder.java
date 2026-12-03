package com.makemytour.hotel.config;

import com.makemytour.hotel.entity.*;
import com.makemytour.hotel.repository.HotelCouponRepository;
import com.makemytour.hotel.repository.HotelRepository;
import com.makemytour.hotel.repository.HotelRoomAvailabilityRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Component
@Order(20)
@RequiredArgsConstructor
public class HotelSeeder implements CommandLineRunner {

    private final HotelRepository hotelRepository;
    private final HotelRoomAvailabilityRepository availabilityRepository;
    private final HotelCouponRepository couponRepository;

    private static final List<String> SUPPLIED_IMAGES = List.of(
        "https://images.unsplash.com/photo-1720070143795-52e5f5ed7eaf?auto=format&fit=crop&w=1200",
        "https://images.unsplash.com/photo-1770665567877-72ee8a7c9051?auto=format&fit=crop&w=1200",
        "https://images.unsplash.com/photo-1791537633218-fe2b84ef66b9?auto=format&fit=crop&w=1200",
        "https://images.unsplash.com/photo-1770807281269-13ba9264070a?auto=format&fit=crop&w=1200",
        "https://images.unsplash.com/photo-1695124568155-0643fa1e29b9?auto=format&fit=crop&w=1200",
        "https://images.unsplash.com/photo-1679988555665-b1686f1b3eb7?auto=format&fit=crop&w=1200",
        "https://images.unsplash.com/photo-1770665567859-129bbd144038?auto=format&fit=crop&w=1200",
        "https://images.unsplash.com/photo-1701421016474-09b19faa9f77?auto=format&fit=crop&w=1200",
        "https://images.unsplash.com/photo-1759387758419-29b22e9f5546?auto=format&fit=crop&w=1200",
        "https://images.unsplash.com/photo-1759387758817-1a1861261963?auto=format&fit=crop&w=1200",
        "https://images.unsplash.com/photo-1767158597961-bd58dccc16bd?auto=format&fit=crop&w=1200",
        "https://images.unsplash.com/photo-1690708186073-17037cd66467?auto=format&fit=crop&w=1200",
        "https://images.unsplash.com/photo-1695411560425-dc6e047fac81?auto=format&fit=crop&w=1200"
    );

    @Override
    @Transactional
    public void run(String... args) {
        seedHotels();
        seedCoupons();
    }

    private void seedHotels() {
        if (hotelRepository.count() > 0) {
            return;
        }

        List<Hotel> seeded = List.of(
            buildHotel(
                "Masai By Kudrats Nilaya", "Goa", "Palolem, South Goa",
                "Survey 48/2, Palolem Beach Road, Canacona, South Goa 403702",
                "300 m from Palolem Beach", "Beach Resort", 4, "4.6", 312,
                0, "Tranquil coastal boutique retreat nestled amidst coconut palms near Palolem Bay with private sit-outs and curated coastal dining.",
                true, "Free cancellation up to 24 hours before check-in. 50% charge thereafter.",
                "Early Bird Beach Offer: 10% property discount applied", "10.00",
                List.of("Free WiFi", "Swimming Pool", "Breakfast Included", "Beach Access", "Airport Shuttle", "Spa"),
                List.of(
                    roomSpec("Deluxe Garden Room", "Air-conditioned room with balcony overlooking tropical palms", 2, 1, "1 King Bed", "Breakfast Included", true, "4600.00", 8, 1),
                    roomSpec("Sea Breeze Cottage", "Spacious cottage steps away from Palolem shore", 3, 2, "1 King + 1 Sofa Bed", "Breakfast & Dinner", true, "7200.00", 5, 2)
                )
            ),
            buildHotel(
                "Villaggio Felicita", "Goa", "Nerul, North Goa",
                "H.No 214, Bhatiwado, Nerul, Bardez, Goa 403114",
                "1.8 km from Coco Beach", "Boutique Hotel", 4, "4.4", 248,
                1, "Charming Indo-Portuguese boutique stay in serene Nerul featuring arched verandas, plunge pool and artisanal Goan breakfast.",
                true, "Free cancellation up to 48 hours prior to arrival.",
                "Member Saver: 8% instant property discount", "8.00",
                List.of("Free WiFi", "Swimming Pool", "Breakfast Included", "Free Parking", "Bar"),
                List.of(
                    roomSpec("Standard Veranda Room", "Cozy heritage-inspired room with sit-out", 2, 1, "1 Queen Bed", "Room Only", false, "3800.00", 10, 0),
                    roomSpec("Premium Poolside Suite", "Pool-facing suite with separate lounge", 3, 2, "1 King Bed", "Breakfast Included", true, "6200.00", 4, 3)
                )
            ),
            buildHotel(
                "Estrela Do Mar Beach Resort", "Goa", "Calangute, North Goa",
                "Khobra Vaddo, Calangute Beach Road, Goa 403516",
                "200 m from Calangute Beach", "Beach Resort", 4, "4.3", 684,
                2, "Lively beachfront resort in Calangute offering direct beach access, poolside cabanas, multi-cuisine dining and family suites.",
                true, "Free cancellation up to 24 hours before check-in.",
                "Coastal Escape: 12% property discount applied", "12.00",
                List.of("Free WiFi", "Swimming Pool", "Beach Access", "Breakfast Included", "Gym", "Restaurant"),
                List.of(
                    roomSpec("Standard Room", "Well-appointed room with modern bath", 2, 1, "1 Queen Bed", "Room Only", false, "4200.00", 12, 4),
                    roomSpec("Sea View Room", "Upper-floor room with panoramic Arabian Sea views", 3, 1, "1 King Bed", "Breakfast Included", true, "6900.00", 6, 2),
                    roomSpec("Family Suite", "Two-bay family suite ideal for 4 guests", 4, 2, "2 Queen Beds", "Breakfast Included", true, "9500.00", 4, 5)
                )
            ),
            buildHotel(
                "FabHotel Gomes Pousada", "Goa", "Panjim, Central Goa",
                "18th June Road, Fontainhas Quarter, Panjim, Goa 403001",
                "500 m from Fontainhas Latin Quarter", "Budget Hotel", 3, "4.1", 195,
                3, "Clean, value-driven stay in historic Panjim within walking distance of Fontainhas cafes, riverfront cruises and business hubs.",
                true, "Free cancellation up to 24 hours before check-in.",
                null, "0.00",
                List.of("Free WiFi", "Breakfast Included", "24x7 Front Desk", "Air Conditioning"),
                List.of(
                    roomSpec("Standard Room", "Compact AC room with work desk", 2, 1, "1 Double Bed", "Room Only", false, "2400.00", 14, 3),
                    roomSpec("Deluxe Room", "Larger corner room with complimentary breakfast", 2, 2, "1 Queen Bed", "Breakfast Included", true, "3100.00", 8, 6)
                )
            ),
            buildHotel(
                "Mirage By KiwiStays", "Goa", "Candolim, North Goa",
                "Fort Aguada Road, Candolim, Goa 403515",
                "650 m from Candolim Beach", "Villa & Serviced Apartment", 4, "4.5", 167,
                4, "Modern serviced residences and pool villas near Fort Aguada with kitchenettes, high-speed WiFi and curated concierge services.",
                false, "Non-refundable promotional rate; date modification allowed once.",
                "Stay Longer Offer: 15% off on Candolim residences", "15.00",
                List.of("Free WiFi", "Swimming Pool", "Kitchenette", "Free Parking", "Air Conditioning"),
                List.of(
                    roomSpec("Studio Apartment", "Bright studio with kitchenette and balcony", 2, 1, "1 King Bed", "Room Only", false, "5100.00", 7, 4),
                    roomSpec("Two-Bedroom Pool Villa", "Private villa suite for families and groups", 4, 2, "2 King Beds", "Breakfast Included", true, "11500.00", 3, 7)
                )
            ),
            buildHotel(
                "MakeMyTour Grand Mumbai", "Mumbai", "Bandra Kurla Complex",
                "Plot C-64, G Block, BKC, Bandra East, Mumbai 400051",
                "15 mins from Chhatrapati Shivaji Maharaj Intl Airport", "Luxury Resort", 5, "4.8", 890,
                5, "Flagship 5-star business and luxury hotel in BKC featuring rooftop infinity pool, fine-dining lounges and executive club floors.",
                true, "Free cancellation up to 24 hours before check-in.",
                "Executive Privilege: 10% off + complimentary airport transfer", "10.00",
                List.of("Free WiFi", "Swimming Pool", "Spa", "Gym", "Breakfast Included", "Restaurant", "Airport Shuttle"),
                List.of(
                    roomSpec("Deluxe City Room", "Soundproofed luxury room with skyline views", 2, 1, "1 King Bed", "Breakfast Included", true, "8900.00", 15, 5),
                    roomSpec("Executive Club Suite", "Corner suite with club lounge access", 3, 2, "1 King Bed", "All Meals Included", true, "14800.00", 6, 8)
                )
            ),
            buildHotel(
                "MakeMyTour Central Delhi", "Delhi", "Connaught Place",
                "14 Barakhamba Road, Connaught Place, New Delhi 110001",
                "400 m from Connaught Place Metro", "Premium Hotel", 4, "4.5", 540,
                6, "Contemporary upscale hotel in the heart of Lutyens' Delhi offering effortless connectivity to metro stations, heritage sites and shopping.",
                true, "Free cancellation up to 24 hours before check-in.",
                "Capital Stay Deal: 10% property discount", "10.00",
                List.of("Free WiFi", "Breakfast Included", "Gym", "Restaurant", "Free Parking", "Business Center"),
                List.of(
                    roomSpec("Standard Room", "Refined room with ergonomic workspace", 2, 1, "1 Queen Bed", "Room Only", false, "5400.00", 12, 6),
                    roomSpec("Premium Suite", "Spacious suite overlooking central avenue", 3, 2, "1 King Bed", "Breakfast Included", true, "8800.00", 5, 9)
                )
            ),
            buildHotel(
                "MakeMyTour Pink City Palace", "Jaipur", "MI Road, Jaipur",
                "28 Mirza Ismail Road, Panch Batti, Jaipur, Rajasthan 302001",
                "2.1 km from Hawa Mahal", "Boutique Hotel", 5, "4.7", 421,
                7, "Rajasthani heritage-inspired palace hotel blending sandstone courtyards, courtyard pool, folk evenings and royal hospitality.",
                true, "Free cancellation up to 48 hours before check-in.",
                "Royal Heritage Offer: 12% discount on all rooms", "12.00",
                List.of("Free WiFi", "Swimming Pool", "Spa", "Breakfast Included", "Restaurant", "Free Parking"),
                List.of(
                    roomSpec("Heritage Deluxe Room", "Traditional jharokha decor with modern comforts", 2, 1, "1 King Bed", "Breakfast Included", true, "6400.00", 9, 7),
                    roomSpec("Maharaja Suite", "Palatial suite with private terrace", 3, 2, "1 King + 1 Daybed", "Breakfast & Dinner", true, "11200.00", 4, 10)
                )
            ),
            buildHotel(
                "MakeMyTour Garden City", "Bengaluru", "Indiranagar",
                "100 Feet Road, HAL 2nd Stage, Indiranagar, Bengaluru 560038",
                "600 m from Indiranagar Metro", "Premium Hotel", 4, "4.5", 378,
                8, "Design-forward urban hotel on Indiranagar 100 Feet Road surrounded by microbreweries, specialty cafes and tech corridors.",
                true, "Free cancellation up to 24 hours before check-in.",
                null, "0.00",
                List.of("Free WiFi", "Gym", "Breakfast Included", "Restaurant", "Free Parking"),
                List.of(
                    roomSpec("Standard Smart Room", "High-speed WiFi and smart TV workspace", 2, 1, "1 Queen Bed", "Room Only", false, "4800.00", 11, 8),
                    roomSpec("Premium Terrace Room", "Corner room with private green balcony", 3, 1, "1 King Bed", "Breakfast Included", true, "7100.00", 5, 11)
                )
            ),
            buildHotel(
                "MakeMyTour Harbour View", "Kochi", "Marine Drive, Ernakulam",
                "Shanmugham Road, Marine Drive, Kochi, Kerala 682031",
                "Overlooking Kochi Backwaters", "Premium Hotel", 4, "4.4", 264,
                9, "Waterfront property overlooking the Arabian Sea & Kochi backwaters with Kerala Ayurvedic spa and sunset deck.",
                true, "Free cancellation up to 24 hours before check-in.",
                "Backwater Special: 10% off on harbour rooms", "10.00",
                List.of("Free WiFi", "Swimming Pool", "Spa", "Breakfast Included", "Restaurant"),
                List.of(
                    roomSpec("Harbour Standard Room", "City & partial backwater views", 2, 1, "1 Queen Bed", "Room Only", false, "4300.00", 10, 9),
                    roomSpec("Sea View Suite", "Panoramic harbour views with complimentary breakfast", 3, 2, "1 King Bed", "Breakfast Included", true, "7600.00", 4, 12)
                )
            ),
            buildHotel(
                "MakeMyTour Lake Palace Retreat", "Udaipur", "Lake Pichola",
                "Pichola West Bank, Udaipur, Rajasthan 313001",
                "400 m from City Palace", "Luxury Resort", 5, "4.9", 512,
                10, "Romantic lakeside luxury retreat featuring marble pavilions, boat jetty, rooftop fine dining and panoramic Aravalli views.",
                true, "Free cancellation up to 72 hours before check-in.",
                "Romantic Escape: 8% lakeside privilege discount", "8.00",
                List.of("Free WiFi", "Swimming Pool", "Spa", "Breakfast Included", "Restaurant", "Airport Shuttle"),
                List.of(
                    roomSpec("Lake View Deluxe Room", "Private jharokha overlooking Lake Pichola", 2, 1, "1 King Bed", "Breakfast Included", true, "11800.00", 8, 10),
                    roomSpec("Royal Lake Suite", "Grand suite with plunge tub and lake deck", 3, 2, "1 King Bed", "Breakfast & Dinner", true, "18500.00", 3, 0)
                )
            ),
            buildHotel(
                "MakeMyTour Mountain Escape", "Manali", "Old Manali Road",
                "Log Huts Area, Old Manali, Himachal Pradesh 175131",
                "1.2 km from Hadimba Temple", "Boutique Hotel", 4, "4.6", 289,
                11, "Cedar-wood mountain lodge with heated rooms, bonfire evenings, apple orchard views and Himalayan trek desk.",
                true, "Free cancellation up to 48 hours before check-in.",
                "Himalayan Retreat: 10% off for mountain stays", "10.00",
                List.of("Free WiFi", "Breakfast Included", "Restaurant", "Free Parking", "Room Heater"),
                List.of(
                    roomSpec("Pine View Room", "Heated wooden cabin room with valley balcony", 2, 1, "1 King Bed", "Breakfast Included", true, "4500.00", 9, 11),
                    roomSpec("Family Duplex Chalet", "Two-level mountain chalet for families", 4, 2, "2 Queen Beds", "Breakfast & Dinner", true, "8200.00", 4, 1)
                )
            ),
            buildHotel(
                "MakeMyTour Deccan Suites", "Hyderabad", "HITEC City",
                "Madhapur Main Road, HITEC City, Hyderabad 500081",
                "800 m from Cyber Towers", "Villa & Serviced Apartment", 4, "4.3", 215,
                12, "Spacious serviced suites tailored for extended corporate and family stays in HITEC City with lounge and fitness studio.",
                true, "Free cancellation up to 24 hours before check-in.",
                null, "0.00",
                List.of("Free WiFi", "Gym", "Kitchenette", "Breakfast Included", "Free Parking"),
                List.of(
                    roomSpec("Executive Studio", "Modern suite with kitchenette and desk", 2, 1, "1 Queen Bed", "Breakfast Included", true, "4100.00", 12, 12),
                    roomSpec("Family Two-Room Suite", "Interconnected suite for 4 adults", 4, 2, "2 Queen Beds", "Breakfast Included", true, "6800.00", 5, 2)
                )
            ),
            buildHotel(
                "MakeMyTour Pune Residency", "Pune", "Koregaon Park",
                "Lane 7, Koregaon Park, Pune, Maharashtra 411001",
                "900 m from Osho Teerth Park", "Budget Hotel", 3, "4.2", 184,
                0, "Tree-lined boutique budget stay in Koregaon Park offering crisp rooms, café breakfast and quick access to Pune airport.",
                true, "Free cancellation up to 24 hours before check-in.",
                "Weekend Saver: 5% instant property discount", "5.00",
                List.of("Free WiFi", "Breakfast Included", "Free Parking", "Air Conditioning"),
                List.of(
                    roomSpec("Standard Room", "Clean AC room with queen bed", 2, 1, "1 Queen Bed", "Room Only", false, "2800.00", 10, 3),
                    roomSpec("Deluxe Balcony Room", "Garden-facing room with breakfast", 2, 2, "1 King Bed", "Breakfast Included", true, "3700.00", 6, 4)
                )
            ),
            buildHotel(
                "MakeMyTour Marina Stay", "Chennai", "Mylapore / Marina Beach",
                "Santhome High Road, Mylapore, Chennai 600004",
                "500 m from Marina Beach", "Premium Hotel", 4, "4.4", 298,
                5, "Coastal city hotel steps from Marina Beach featuring South Indian filter-coffee lounge, rooftop dining and quiet rooms.",
                true, "Free cancellation up to 24 hours before check-in.",
                "Coastal City Deal: 8% property discount", "8.00",
                List.of("Free WiFi", "Breakfast Included", "Gym", "Restaurant", "Free Parking"),
                List.of(
                    roomSpec("Standard City Room", "Modern room with workspace", 2, 1, "1 Queen Bed", "Room Only", false, "3900.00", 11, 5),
                    roomSpec("Bay View Premium Room", "High-floor room with Bay of Bengal breeze", 3, 1, "1 King Bed", "Breakfast Included", true, "5900.00", 5, 6)
                )
            )
        );

        List<Hotel> savedHotels = hotelRepository.saveAll(seeded);

        // Seed 60 days of room availability starting from today
        LocalDate start = LocalDate.now();
        List<HotelRoomAvailability> availBatch = new ArrayList<>();
        for (Hotel hotel : savedHotels) {
            for (HotelRoomType rt : hotel.getRoomTypes()) {
                for (int d = 0; d < 60; d++) {
                    availBatch.add(HotelRoomAvailability.builder()
                        .roomType(rt)
                        .availabilityDate(start.plusDays(d))
                        .availableRooms(rt.getTotalInventory())
                        .build());
                }
            }
        }
        availabilityRepository.saveAll(availBatch);
    }

    private void seedCoupons() {
        if (couponRepository.count() > 0) {
            return;
        }
        LocalDate today = LocalDate.now();
        couponRepository.saveAll(List.of(
            HotelCoupon.builder()
                .code("HOTELFIRST")
                .description("Flat 15% off up to ₹2,000 on hotel bookings above ₹3,500")
                .discountType("PERCENT")
                .discountValue(new BigDecimal("15.00"))
                .maximumDiscount(new BigDecimal("2000.00"))
                .minimumBookingAmount(new BigDecimal("3500.00"))
                .validFrom(today.minusDays(5))
                .validUntil(today.plusDays(180))
                .usageLimit(1000)
                .active(true)
                .build(),
            HotelCoupon.builder()
                .code("STAY500")
                .description("Flat ₹500 instant discount on stays above ₹2,500")
                .discountType("FLAT")
                .discountValue(new BigDecimal("500.00"))
                .maximumDiscount(new BigDecimal("500.00"))
                .minimumBookingAmount(new BigDecimal("2500.00"))
                .validFrom(today.minusDays(5))
                .validUntil(today.plusDays(180))
                .usageLimit(1000)
                .active(true)
                .build(),
            HotelCoupon.builder()
                .code("GOA10")
                .description("10% off up to ₹1,500 on resort & boutique stays above ₹4,000")
                .discountType("PERCENT")
                .discountValue(new BigDecimal("10.00"))
                .maximumDiscount(new BigDecimal("1500.00"))
                .minimumBookingAmount(new BigDecimal("4000.00"))
                .validFrom(today.minusDays(5))
                .validUntil(today.plusDays(180))
                .usageLimit(1000)
                .active(true)
                .build()
        ));
    }

    private record RoomSpec(
        String name, String desc, int maxAdults, int maxChildren, String beds,
        String mealPlan, boolean breakfast, BigDecimal price, int inventory, int imgIdx
    ) {}

    private RoomSpec roomSpec(
        String name, String desc, int maxAdults, int maxChildren, String beds,
        String mealPlan, boolean breakfast, String price, int inventory, int imgIdx
    ) {
        return new RoomSpec(name, desc, maxAdults, maxChildren, beds, mealPlan, breakfast, new BigDecimal(price), inventory, imgIdx);
    }

    private Hotel buildHotel(
        String name, String city, String locality, String address, String landmark,
        String propertyType, int starRating, String guestRating, int reviewCount,
        int primaryImgIdx, String description, boolean freeCancellation, String cancellationPolicy,
        String offerText, String offerDiscountPercent,
        List<String> amenities, List<RoomSpec> rooms
    ) {
        String primaryUrl = SUPPLIED_IMAGES.get(primaryImgIdx % SUPPLIED_IMAGES.size());
        Hotel hotel = Hotel.builder()
            .name(name)
            .description(description)
            .destinationCity(city)
            .locality(locality)
            .address(address)
            .nearbyLandmark(landmark)
            .propertyType(propertyType)
            .starRating(starRating)
            .guestRating(new BigDecimal(guestRating))
            .reviewCount(reviewCount)
            .primaryImageUrl(primaryUrl)
            .checkInTime("14:00")
            .checkOutTime("11:00")
            .cancellationPolicy(cancellationPolicy)
            .freeCancellation(freeCancellation)
            .offerText(offerText)
            .offerDiscountPercent(new BigDecimal(offerDiscountPercent))
            .active(true)
            .build();

        for (int i = 0; i < 4; i++) {
            String url = SUPPLIED_IMAGES.get((primaryImgIdx + i) % SUPPLIED_IMAGES.size());
            hotel.getImages().add(HotelImage.builder()
                .hotel(hotel)
                .imageUrl(url)
                .displayOrder(i)
                .primaryImage(i == 0)
                .build());
        }

        for (String a : amenities) {
            hotel.getAmenities().add(HotelAmenity.builder()
                .hotel(hotel)
                .amenityName(a)
                .build());
        }

        for (RoomSpec rs : rooms) {
            hotel.getRoomTypes().add(HotelRoomType.builder()
                .hotel(hotel)
                .roomName(rs.name())
                .description(rs.desc())
                .maxAdults(rs.maxAdults())
                .maxChildren(rs.maxChildren())
                .bedConfiguration(rs.beds())
                .mealPlan(rs.mealPlan())
                .breakfastIncluded(rs.breakfast())
                .pricePerNight(rs.price())
                .totalInventory(rs.inventory())
                .imageUrl(SUPPLIED_IMAGES.get(rs.imgIdx() % SUPPLIED_IMAGES.size()))
                .active(true)
                .build());
        }

        return hotel;
    }
}
