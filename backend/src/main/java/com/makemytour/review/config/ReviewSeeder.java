package com.makemytour.review.config;

import com.makemytour.flight.Flight;
import com.makemytour.flight.FlightRepository;
import com.makemytour.hotel.entity.Hotel;
import com.makemytour.hotel.repository.HotelRepository;
import com.makemytour.review.entity.Review;
import com.makemytour.review.entity.ReviewReply;
import com.makemytour.review.repository.ReviewRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Component
@Order(30)
@RequiredArgsConstructor
public class ReviewSeeder implements CommandLineRunner {

    private final ReviewRepository reviewRepository;
    private final HotelRepository hotelRepository;
    private final FlightRepository flightRepository;

    private record DemoReviewSeed(
        String author, int rating, String title, String comment,
        int daysAgo, int helpfulCount, String replyAuthor, String replyText
    ) {}

    @Override
    @Transactional
    public void run(String... args) {
        if (reviewRepository.countBySeededDemoTrue() > 0) {
            return;
        }

        List<Hotel> hotels = hotelRepository.findAll();
        List<Flight> flights = flightRepository.findAll();
        if (hotels.isEmpty() || flights.isEmpty()) {
            return;
        }

        List<DemoReviewSeed> hotelSeeds = List.of(
            new DemoReviewSeed("Aarav Mehta", 5, "Peaceful stay near the beach",
                "Loved waking up to coconut palms and the short walk to the shore. Staff arranged a scooter within 15 minutes and breakfast had fresh hoppers.",
                3, 14, "Property Host", "Thank you Aarav! Glad you enjoyed the morning breakfast and quick walk to the beach."),
            new DemoReviewSeed("Sneha Iyer", 4, "Clean rooms and warm hospitality",
                "Check-in took just five minutes and our garden room was spotless. WiFi slowed down slightly around 8 PM, otherwise a great 3-night break.",
                7, 9, null, null),
            new DemoReviewSeed("Rohan Kulkarni", 5, "Great Indo-Portuguese charm",
                "The arched veranda and plunge pool gave the whole property a relaxed vibe. Quiet neighbourhood yet 10 minutes from Candolim cafes.",
                11, 18, "Villaggio Desk", "We appreciate your kind words Rohan and hope to host you again soon."),
            new DemoReviewSeed("Priya Nair", 4, "Good value boutique stay",
                "Breakfast spread was modest but fresh. Room linen smelled crisp and parking right outside the gate made our road trip easy.",
                14, 6, null, null),
            new DemoReviewSeed("Vikramaditya Rao", 4, "Right on Calangute stretch",
                "Direct beach access is the biggest plus here. Pool gets busy with families around 5 PM, so morning swims are much quieter.",
                5, 11, null, null),
            new DemoReviewSeed("Meera Krishnan", 3, "Decent location, noisy corridor",
                "Beach proximity and restaurant food were lovely, though weekend group check-ins made the hallway noisy past midnight.",
                19, 4, null, null),
            new DemoReviewSeed("Karan Malhotra", 4, "Convenient Fontainhas base",
                "Walking around the Latin Quarter cafes from here was effortless. Rooms are compact as expected for a city budget stay, very clean.",
                9, 7, null, null),
            new DemoReviewSeed("Ananya Chatterjee", 2, "Small bathroom and slow AC",
                "Staff were polite and front desk helped with cab booking, but our room AC took nearly an hour to cool down in the afternoon.",
                23, 5, "Front Desk", "Sorry about the cooling delay Ananya. We have serviced that unit so future guests stay comfortable."),
            new DemoReviewSeed("Siddharth Joshi", 5, "Ideal for a 4-day workation",
                "Kitchenette had everything we needed and the 100 Mbps WiFi held up through back-to-back video calls without a single drop.",
                6, 16, null, null),
            new DemoReviewSeed("Divya Menon", 4, "Spacious apartment near Fort Aguada",
                "Our family of four had plenty of room to spread out. Only wish the pool stayed open until 9 PM instead of 7:30 PM.",
                16, 8, null, null),
            new DemoReviewSeed("Nikhil Kapoor", 5, "Seamless BKC business stay",
                "Zero street noise despite being right in BKC. Rooftop pool at sunset and quick airport drop-off made my 2-day Mumbai trip effortless.",
                4, 21, null, null),
            new DemoReviewSeed("Tanya Deshmukh", 5, "Worth every rupee for special occasions",
                "Executive lounge snacks were generous and housekeeping noticed we were celebrating an anniversary and left a small pastry box.",
                12, 15, "Guest Relations", "Happy anniversary Tanya! Thank you for celebrating with us in Mumbai."),
            new DemoReviewSeed("Harshvardhan Singh", 4, "Steps away from Connaught Place",
                "Metro access saved us from Delhi traffic. Room desk was ergonomic and breakfast idli-sambar was surprisingly authentic.",
                8, 10, null, null),
            new DemoReviewSeed("Pooja Bansal", 3, "Average room size for the tariff",
                "Central location is unbeatable and staff are courteous, though the standard room felt slightly tight with two large suitcases.",
                21, 3, null, null),
            new DemoReviewSeed("Devansh Agarwal", 5, "Royal courtyard ambience",
                "Sandstone arches and evening folk music in the courtyard felt genuinely special. Rooms are quiet and well insulated.",
                2, 19, null, null),
            new DemoReviewSeed("Ishita Sharma", 4, "Great base for Jaipur sightseeing",
                "Hawa Mahal was a quick auto ride away. Loved the pool after a hot afternoon at Amber Fort.",
                15, 7, null, null),
            new DemoReviewSeed("Pranav Hegde", 5, "Right in the heart of Indiranagar",
                "Walked to three great coffee roasters on 100 Feet Road. Rooms feel modern and the rain shower pressure was fantastic.",
                10, 12, null, null),
            new DemoReviewSeed("Shruti Venkatesh", 4, "Clean, smart, reliable WiFi",
                "Checked in late at 11 PM and the night team had my key ready in seconds. Breakfast coffee could be stronger.",
                18, 5, null, null),
            new DemoReviewSeed("Gautam Nambiar", 5, "Gorgeous backwater sunset views",
                "Booked the sea view suite and watched ferries glide past from the balcony. Ayurvedic massage at the spa was top-notch.",
                7, 13, null, null),
            new DemoReviewSeed("Lakshmi Pillai", 4, "Calm waterfront location",
                "Marine Drive promenade is right outside. Room service took 35 minutes during dinner rush, food arrived piping hot though.",
                20, 4, null, null),
            new DemoReviewSeed("Kabir Bedi", 5, "Unforgettable Lake Pichola mornings",
                "Sipping masala chai overlooking City Palace across the water is something else. Staff anticipated every detail.",
                1, 27, "Concierge Team", "Thank you Kabir! Lake Pichola mornings truly are magical."),
            new DemoReviewSeed("Nandini Rathore", 5, "Impeccable heritage luxury",
                "Marble courtyard and boat jetty made arrival feel cinematic. Pricey, yes, but the service level matches 5-star expectations.",
                13, 16, null, null),
            new DemoReviewSeed("Rishabh Verma", 5, "Cozy heated cabins in Old Manali",
                "Temperatures dropped to 4°C outside and the cedar room stayed toasty all night. Bonfire evening with apple cider was a highlight.",
                6, 14, null, null),
            new DemoReviewSeed("Aditi Thakur", 4, "Scenic orchard views and warm hosts",
                "Hadimba Temple trail starts nearby. Steep driveway if you have heavy luggage, though bellboys carried everything up cheerfully.",
                17, 6, null, null),
            new DemoReviewSeed("Saurabh Reddy", 4, "Practical HITEC City serviced stay",
                "Having a microwave and dining table helped during a week-long client visit. Gym has decent dumbbells and two treadmills.",
                9, 8, null, null),
            new DemoReviewSeed("Keerthana Rao", 1, "Delayed room readiness on arrival",
                "Arrived at 3:15 PM after check-in time and still waited 50 minutes for housekeeping to finish. Refund/discount was not offered.",
                25, 11, null, null),
            new DemoReviewSeed("Manish Kulkarni", 4, "Leafy Koregaon Park budget gem",
                "Quiet lane surrounded by trees and cafes. No frills, crisp sheets, hot water anytime and friendly reception.",
                5, 9, null, null),
            new DemoReviewSeed("Zoya Merchant", 3, "Simple room, noisy morning birds",
                "Good budget pick for a quick Pune weekend. Wall insulation is thin so you hear corridor doors early in the morning.",
                22, 2, null, null),
            new DemoReviewSeed("Arjun Sundaram", 5, "Filter coffee and Marina breeze",
                "High-floor bay room had a lovely sea breeze. Mylapore temple streets are 5 minutes away and breakfast pongal was delicious.",
                11, 10, null, null),
            new DemoReviewSeed("Bhavana Natarajan", 4, "Comfortable family stay in Mylapore",
                "Clean rooms, courteous staff and easy cab pickup for Chennai Central. Parking ramp is a bit narrow for large SUVs.",
                19, 5, null, null)
        );

        List<DemoReviewSeed> flightSeeds = List.of(
            new DemoReviewSeed("Raghavendra Pai", 5, "On-time departure and smooth landing",
                "Boarding finished 10 minutes early and cabin crew kept aisle service quick and polite. Legroom on the A320neo was comfortable for 2 hours.",
                2, 16, null, null),
            new DemoReviewSeed("Pallavi Sengupta", 4, "Clean cabin, decent snack box",
                "Flight left on schedule and baggage arrived at belt 3 within 12 minutes of touchdown. Seat recline is limited in standard economy.",
                6, 9, null, null),
            new DemoReviewSeed("tarun_bhatia", 3, "25-minute ATC delay at Mumbai",
                "Pilot gave clear updates while waiting for takeoff slot. Crew handled water service well, though overhead bins filled up fast.",
                10, 7, "Airline Support", "Thank you for your feedback Tarun. We always aim to keep passengers informed during ATC holds."),
            new DemoReviewSeed("Neha Chawla", 5, "Smooth early-morning red-eye",
                "Zero turbulence and dim cabin lighting let everyone nap. Online web check-in and QR boarding worked without a hitch.",
                4, 12, null, null),
            new DemoReviewSeed("Sameer Qureshi", 4, "Good value fare and courteous crew",
                "Booked 3 days ahead and got a fair dynamic fare. In-flight sandwich was fresh; wish hot tea was served faster.",
                13, 5, null, null),
            new DemoReviewSeed("Anjali Deshpande", 2, "Baggage took 40 minutes at Delhi",
                "The flight itself was fine and on time, but waiting 40 minutes at Terminal 3 luggage carousel late at night was exhausting.",
                17, 13, null, null),
            new DemoReviewSeed("Vivek Oberoi-K", 5, "Seamless connection experience",
                "Crew proactively guided tight-connection passengers at arrival gate. Clean washrooms and calm boarding process.",
                5, 11, null, null),
            new DemoReviewSeed("Meenakshi Iyer", 4, "Reliable morning shuttle",
                "Take this route twice a month for work. Seats are firm but clean, and arrival is consistently within 5 minutes of schedule.",
                9, 8, null, null),
            new DemoReviewSeed("Deepak Chopra-R", 5, "Great legroom in front rows",
                "Picked a front-row economy seat and had plenty of knee space. Smooth touchdown even in light coastal crosswinds.",
                3, 14, null, null),
            new DemoReviewSeed("Shalini Gupta", 3, "Cabin felt warm before takeoff",
                "Ground AC struggled while boarding in peak afternoon heat, though it cooled down nicely 10 minutes after climb.",
                15, 4, null, null),
            new DemoReviewSeed("Yashwant Kulkarni", 4, "Hassle-free Bengaluru-Goa hop",
                "Short 1-hour flight, departed 5 minutes early and landed right on time. Friendly ground staff at the boarding gate.",
                8, 6, null, null),
            new DemoReviewSeed("Farah Siddiqui", 5, "Super attentive cabin crew",
                "Travelling with my elderly mother and the crew offered extra pillows and helped stow our cabin bag immediately.",
                1, 22, "Cabin Care", "Thank you Farah! We will pass your appreciation along to the crew on this sector."),
            new DemoReviewSeed("Kishore Kumar V", 4, "Clean seats and quiet cabin",
                "Newer aircraft interior with USB charging ports under every seat. Snacks are paid on this fare class, clearly stated during booking.",
                12, 7, null, null),
            new DemoReviewSeed("Ritika Arora", 1, "Rescheduled twice without clear SMS",
                "Departure shifted by 90 minutes and the terminal gate changed twice. Flight crew were apologetic once onboard, ground comms need work.",
                21, 15, null, null),
            new DemoReviewSeed("Abhishek Tiwari", 5, "Fastest coastal route",
                "Check-in counter took under 5 minutes and we landed 12 minutes ahead of schedule. Great value when booked early.",
                7, 9, null, null),
            new DemoReviewSeed("Sonalika Bose", 4, "Smooth evening flight",
                "Window view over the Western Ghats was gorgeous. Cabin lights dimmed gently and landing was butter-smooth.",
                14, 5, null, null),
            new DemoReviewSeed("Mohit Chauhan-D", 3, "Tight middle seat, punctual flight",
                "Got stuck in a middle seat on a full flight so shoulders felt cramped, but arrival was bang on time.",
                18, 3, null, null),
            new DemoReviewSeed("Priyanka Nayar", 5, "Zero queues and great punctuality",
                "Everything from bag drop to disembarkation ran like clockwork. Would gladly fly this airline again.",
                5, 10, null, null),
            new DemoReviewSeed("Gaurav Sharma", 4, "Comfortable 2-hour hop",
                "Good seat cushion support and clear pilot announcements throughout. Coffee was hot and reasonably priced.",
                11, 6, null, null),
            new DemoReviewSeed("Kavita Krishnan", 4, "Pleasant weekend getaway flight",
                "No delays, clean tray tables and polite staff. Overhead bin space was ample for our group of three.",
                16, 4, null, null)
        );

        List<Review> toSave = new ArrayList<>();
        LocalDateTime now = LocalDateTime.now();

        for (int i = 0; i < hotelSeeds.size(); i++) {
            DemoReviewSeed s = hotelSeeds.get(i);
            Hotel h = hotels.get(i % hotels.size());
            Review r = Review.builder()
                .targetType("HOTEL")
                .hotel(h)
                .authorName(s.author())
                .rating(s.rating())
                .title(s.title())
                .comment(s.comment())
                .verifiedBooking(false)
                .seededDemo(true)
                .helpfulCount(s.helpfulCount())
                .status("ACTIVE")
                .createdAt(now.minusDays(s.daysAgo()))
                .updatedAt(now.minusDays(s.daysAgo()))
                .build();
            if (s.replyAuthor() != null && s.replyText() != null) {
                r.getReplies().add(ReviewReply.builder()
                    .review(r)
                    .authorName(s.replyAuthor())
                    .replyText(s.replyText())
                    .seededDemo(true)
                    .createdAt(now.minusDays(Math.max(0, s.daysAgo() - 1)))
                    .updatedAt(now.minusDays(Math.max(0, s.daysAgo() - 1)))
                    .build());
            }
            toSave.add(r);
        }

        for (int i = 0; i < flightSeeds.size(); i++) {
            DemoReviewSeed s = flightSeeds.get(i);
            Flight f = flights.get(i % flights.size());
            Review r = Review.builder()
                .targetType("FLIGHT")
                .flight(f)
                .authorName(s.author())
                .rating(s.rating())
                .title(s.title())
                .comment(s.comment())
                .verifiedBooking(false)
                .seededDemo(true)
                .helpfulCount(s.helpfulCount())
                .status("ACTIVE")
                .createdAt(now.minusDays(s.daysAgo()))
                .updatedAt(now.minusDays(s.daysAgo()))
                .build();
            if (s.replyAuthor() != null && s.replyText() != null) {
                r.getReplies().add(ReviewReply.builder()
                    .review(r)
                    .authorName(s.replyAuthor())
                    .replyText(s.replyText())
                    .seededDemo(true)
                    .createdAt(now.minusDays(Math.max(0, s.daysAgo() - 1)))
                    .updatedAt(now.minusDays(Math.max(0, s.daysAgo() - 1)))
                    .build());
            }
            toSave.add(r);
        }

        reviewRepository.saveAll(toSave);
    }
}
