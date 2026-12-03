package com.makemytour.config;

import com.makemytour.booking.entity.Coupon;
import com.makemytour.booking.repository.CouponRepository;
import com.makemytour.flight.Flight;
import com.makemytour.flight.FlightRepository;
import com.makemytour.flightstatus.entity.FlightStatusHistory;
import com.makemytour.flightstatus.enums.FlightStatusEnum;
import com.makemytour.flightstatus.repository.FlightStatusHistoryRepository;
import com.makemytour.pricing.entity.FlightPriceHistory;
import com.makemytour.pricing.entity.HolidayCalendar;
import com.makemytour.pricing.entity.PricingRule;
import com.makemytour.pricing.repository.FlightPriceHistoryRepository;
import com.makemytour.pricing.repository.HolidayCalendarRepository;
import com.makemytour.pricing.repository.PricingRuleRepository;
import com.makemytour.refund.entity.RefundPolicy;
import com.makemytour.refund.entity.RefundPolicyTier;
import com.makemytour.refund.repository.RefundPolicyRepository;
import com.makemytour.user.User;
import com.makemytour.user.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    private final FlightRepository flightRepository;
    private final FlightStatusHistoryRepository historyRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final PricingRuleRepository pricingRuleRepository;
    private final HolidayCalendarRepository holidayCalendarRepository;
    private final FlightPriceHistoryRepository priceHistoryRepository;
    private final CouponRepository couponRepository;
    private final RefundPolicyRepository refundPolicyRepository;

    public DataSeeder(
        FlightRepository flightRepository,
        FlightStatusHistoryRepository historyRepository,
        UserRepository userRepository,
        PasswordEncoder passwordEncoder,
        PricingRuleRepository pricingRuleRepository,
        HolidayCalendarRepository holidayCalendarRepository,
        FlightPriceHistoryRepository priceHistoryRepository,
        CouponRepository couponRepository,
        RefundPolicyRepository refundPolicyRepository
    ) {
        this.flightRepository = flightRepository;
        this.historyRepository = historyRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.pricingRuleRepository = pricingRuleRepository;
        this.holidayCalendarRepository = holidayCalendarRepository;
        this.priceHistoryRepository = priceHistoryRepository;
        this.couponRepository = couponRepository;
        this.refundPolicyRepository = refundPolicyRepository;
    }

    @Override
    @Transactional
    public void run(String... args) {
        seedUsers();
        seedPricingRules();
        seedHolidays();
        seedCoupons();
        seedRefundPolicy();
        seedFlights();
    }

    private void seedUsers() {
        if (!userRepository.existsByEmailIgnoreCase("demo@makemytour.com")) {
            userRepository.save(User.builder()
                .name("Demo User")
                .email("demo@makemytour.com")
                .passwordHash(passwordEncoder.encode("Demo@123"))
                .role("ROLE_USER")
                .build());
        }
        if (!userRepository.existsByEmailIgnoreCase("admin@makemytour.com")) {
            userRepository.save(User.builder()
                .name("Demo Admin")
                .email("admin@makemytour.com")
                .passwordHash(passwordEncoder.encode("Admin@123"))
                .role("ROLE_ADMIN")
                .build());
        }
    }

    private void seedPricingRules() {
        if (pricingRuleRepository.findByRuleKey("DEFAULT").isEmpty()) {
            pricingRuleRepository.save(PricingRule.builder()
                .ruleKey("DEFAULT")
                .holidayMultiplier(new BigDecimal("1.20"))
                .peakDemandMultiplier(new BigDecimal("1.10"))
                .lowSeatMultiplier(new BigDecimal("1.05"))
                .lowSeatThreshold(10)
                .minMultiplier(new BigDecimal("0.85"))
                .maxMultiplier(new BigDecimal("1.60"))
                .forceHolidayMode(false)
                .forceHighDemandMode(false)
                .passengerServiceFee(new BigDecimal("300.00"))
                .convenienceFee(new BigDecimal("149.00"))
                .gstRatePercent(new BigDecimal("5.00"))
                .updatedAt(LocalDateTime.now())
                .build());
        }
    }

    private void seedHolidays() {
        if (holidayCalendarRepository.count() > 0) return;
        int year = LocalDate.now().getYear();
        holidayCalendarRepository.saveAll(List.of(
            HolidayCalendar.builder()
                .holidayName("Republic Day Long Weekend")
                .startDate(LocalDate.of(year + 1, 1, 24))
                .endDate(LocalDate.of(year + 1, 1, 27))
                .multiplier(new BigDecimal("1.20"))
                .active(true)
                .build(),
            HolidayCalendar.builder()
                .holidayName("Summer Holiday Peak")
                .startDate(LocalDate.of(year + 1, 5, 1))
                .endDate(LocalDate.of(year + 1, 6, 15))
                .multiplier(new BigDecimal("1.20"))
                .active(true)
                .build(),
            HolidayCalendar.builder()
                .holidayName("Diwali Festive Week")
                .startDate(LocalDate.of(year, 10, 28))
                .endDate(LocalDate.of(year, 11, 5))
                .multiplier(new BigDecimal("1.20"))
                .active(true)
                .build(),
            HolidayCalendar.builder()
                .holidayName("Christmas & Year-End Rush")
                .startDate(LocalDate.of(year, 12, 22))
                .endDate(LocalDate.of(year, 12, 31))
                .multiplier(new BigDecimal("1.20"))
                .active(true)
                .build(),
            HolidayCalendar.builder()
                .holidayName("New Year Travel Period")
                .startDate(LocalDate.of(year + 1, 1, 1))
                .endDate(LocalDate.of(year + 1, 1, 4))
                .multiplier(new BigDecimal("1.20"))
                .active(true)
                .build()
        ));
    }

    private void seedCoupons() {
        List<Coupon> coupons = List.of(
            Coupon.builder()
                .code("MMTFIRST")
                .description("10% instant discount up to ₹1,000 on domestic flights")
                .discountType("PERCENT")
                .discountValue(new BigDecimal("10.00"))
                .minOrderAmount(new BigDecimal("2000.00"))
                .maxDiscount(new BigDecimal("1000.00"))
                .active(true)
                .build(),
            Coupon.builder()
                .code("FLY500")
                .description("Flat ₹500 off on bookings above ₹4,000")
                .discountType("FLAT")
                .discountValue(new BigDecimal("500.00"))
                .minOrderAmount(new BigDecimal("4000.00"))
                .maxDiscount(new BigDecimal("500.00"))
                .active(true)
                .build(),
            Coupon.builder()
                .code("SAVE300")
                .description("Flat ₹300 off on bookings above ₹2,500")
                .discountType("FLAT")
                .discountValue(new BigDecimal("300.00"))
                .minOrderAmount(new BigDecimal("2500.00"))
                .maxDiscount(new BigDecimal("300.00"))
                .active(true)
                .build()
        );
        for (Coupon c : coupons) {
            if (couponRepository.findByCodeIgnoreCaseAndActiveTrue(c.getCode()).isEmpty()) {
                couponRepository.save(c);
            }
        }
    }

    private void seedRefundPolicy() {
        if (refundPolicyRepository.count() > 0) return;
        RefundPolicy policy = RefundPolicy.builder()
            .policyName("Standard Flight Cancellation Policy")
            .version(1)
            .enabled(true)
            .effectiveDate(LocalDate.now())
            .createdAt(LocalDateTime.now())
            .updatedAt(LocalDateTime.now())
            .build();
        policy.getTiers().add(RefundPolicyTier.builder()
            .policy(policy)
            .minBookingAgeHours(0)
            .maxBookingAgeHours(24)
            .refundPercentage(new BigDecimal("50.00"))
            .fixedDeduction(BigDecimal.ZERO)
            .build());
        policy.getTiers().add(RefundPolicyTier.builder()
            .policy(policy)
            .minBookingAgeHours(24)
            .maxBookingAgeHours(null)
            .refundPercentage(new BigDecimal("25.00"))
            .fixedDeduction(BigDecimal.ZERO)
            .build());
        refundPolicyRepository.save(policy);
    }

    private void seedFlights() {
        LocalDate d0 = LocalDate.now();
        LocalDate d1 = d0.plusDays(1);
        LocalDate d2 = d0.plusDays(2);
        LocalDate d3 = d0.plusDays(3);
        LocalDate d5 = d0.plusDays(5);
        LocalDate d7 = d0.plusDays(7);

        List<Flight> catalog = new ArrayList<>(List.of(
            // 5 Core Simulator Demo Flights (preserved)
            buildFlight("AI101", "Air India", "Mumbai", "BOM", "New Delhi", "DEL",
                d0, LocalTime.of(10, 30), LocalTime.of(12, 45),
                FlightStatusEnum.DELAYED, "Delayed by 1 hour", 60, "Adverse weather conditions.", null,
                "T2", "Gate A4", 0, "5850.00", 28, "ECONOMY,PREMIUM_ECONOMY,BUSINESS,FIRST_CLASS"),

            buildFlight("6E301", "IndiGo", "Delhi", "DEL", "Bengaluru", "BLR",
                d0, LocalTime.of(14, 0), LocalTime.of(16, 45),
                FlightStatusEnum.ON_TIME, "On Time", 0, null, null,
                "T1", "Gate B12", 0, "6100.00", 42, "ECONOMY,PREMIUM_ECONOMY"),

            buildFlight("UK801", "Vistara", "Mumbai", "BOM", "Goa", "GOI",
                d0, LocalTime.of(11, 15), LocalTime.of(12, 30),
                FlightStatusEnum.BOARDING, "Boarding is now in progress.", 0, null, null,
                "T2", "Gate C7", 15, "3950.00", 19, "ECONOMY,PREMIUM_ECONOMY,BUSINESS"),

            buildFlight("SG405", "SpiceJet", "Bengaluru", "BLR", "Hyderabad", "HYD",
                d0, LocalTime.of(15, 30), LocalTime.of(16, 45),
                FlightStatusEnum.CANCELLED, "Cancelled", 0, null, "Operational reasons.",
                "T1", "Gate D2", 0, "3200.00", 0, "ECONOMY"),

            buildFlight("AI202", "Air India", "Chennai", "MAA", "Mumbai", "BOM",
                d0, LocalTime.of(9, 15), LocalTime.of(11, 20),
                FlightStatusEnum.IN_AIR, "In Air - On Schedule", 0, null, null,
                "T4", "Gate A9", 60, "4750.00", 24, "ECONOMY,PREMIUM_ECONOMY,BUSINESS"),

            // Mumbai <-> Delhi (Multiple dates & airlines)
            onTime("6E5321", "IndiGo", "Mumbai", "BOM", "Delhi", "DEL", d1, LocalTime.of(6, 15), LocalTime.of(8, 25), "T2", "Gate B3", "4850.00", 36, "ECONOMY,PREMIUM_ECONOMY"),
            onTime("QP1108", "Akasa Air", "Mumbai", "BOM", "Delhi", "DEL", d1, LocalTime.of(13, 15), LocalTime.of(15, 25), "T1", "Gate A11", "4350.00", 8, "ECONOMY"),
            onTime("AI864", "Air India", "Mumbai", "BOM", "Delhi", "DEL", d1, LocalTime.of(19, 30), LocalTime.of(21, 45), "T2", "Gate C4", "5900.00", 22, "ECONOMY,PREMIUM_ECONOMY,BUSINESS,FIRST_CLASS"),
            onTime("SG152", "SpiceJet", "Mumbai", "BOM", "Delhi", "DEL", d2, LocalTime.of(9, 0), LocalTime.of(11, 10), "T1", "Gate D1", "4550.00", 31, "ECONOMY"),
            onTime("IX1014", "Air India Express", "Mumbai", "BOM", "Delhi", "DEL", d5, LocalTime.of(21, 10), LocalTime.of(23, 25), "T2", "Gate A7", "4200.00", 40, "ECONOMY"),

            onTime("AI805", "Air India", "Delhi", "DEL", "Mumbai", "BOM", d1, LocalTime.of(8, 0), LocalTime.of(10, 15), "T3", "Gate A2", "5400.00", 30, "ECONOMY,PREMIUM_ECONOMY,BUSINESS,FIRST_CLASS"),
            onTime("6E204", "IndiGo", "Delhi", "DEL", "Mumbai", "BOM", d1, LocalTime.of(16, 20), LocalTime.of(18, 30), "T1", "Gate B8", "4750.00", 52, "ECONOMY,PREMIUM_ECONOMY"),
            onTime("IX1042", "Air India Express", "Delhi", "DEL", "Mumbai", "BOM", d2, LocalTime.of(20, 10), LocalTime.of(22, 25), "T3", "Gate D5", "4199.00", 38, "ECONOMY"),
            onTime("QP1120", "Akasa Air", "Delhi", "DEL", "Mumbai", "BOM", d3, LocalTime.of(11, 40), LocalTime.of(13, 50), "T1", "Gate C3", "4490.00", 9, "ECONOMY"),

            // Mumbai <-> Bengaluru
            onTime("6E512", "IndiGo", "Mumbai", "BOM", "Bengaluru", "BLR", d1, LocalTime.of(6, 45), LocalTime.of(8, 30), "T2", "Gate B1", "4450.00", 40, "ECONOMY,PREMIUM_ECONOMY"),
            onTime("QP1320", "Akasa Air", "Mumbai", "BOM", "Bengaluru", "BLR", d2, LocalTime.of(15, 10), LocalTime.of(16, 55), "T1", "Gate A7", "3990.00", 34, "ECONOMY"),
            onTime("AI609", "Air India", "Mumbai", "BOM", "Bengaluru", "BLR", d3, LocalTime.of(20, 0), LocalTime.of(21, 50), "T2", "Gate C9", "5100.00", 7, "ECONOMY,PREMIUM_ECONOMY,BUSINESS"),
            onTime("AI678", "Air India", "Bengaluru", "BLR", "Mumbai", "BOM", d1, LocalTime.of(12, 30), LocalTime.of(14, 15), "T2", "Gate C2", "4600.00", 26, "ECONOMY,PREMIUM_ECONOMY,BUSINESS"),
            onTime("6E518", "IndiGo", "Bengaluru", "BLR", "Mumbai", "BOM", d2, LocalTime.of(7, 15), LocalTime.of(9, 0), "T1", "Gate B5", "4300.00", 45, "ECONOMY,PREMIUM_ECONOMY"),

            // Mumbai <-> Goa
            onTime("SG8169", "SpiceJet", "Mumbai", "BOM", "Goa", "GOI", d1, LocalTime.of(11, 0), LocalTime.of(12, 15), "T1", "Gate D4", "3299.00", 48, "ECONOMY"),
            onTime("6E344", "IndiGo", "Mumbai", "BOM", "Goa", "GOI", d3, LocalTime.of(16, 30), LocalTime.of(17, 45), "T2", "Gate A8", "3650.00", 29, "ECONOMY,PREMIUM_ECONOMY"),
            onTime("6E345", "IndiGo", "Goa", "GOI", "Mumbai", "BOM", d2, LocalTime.of(18, 30), LocalTime.of(19, 45), "T1", "Gate A3", "3550.00", 32, "ECONOMY,PREMIUM_ECONOMY"),
            onTime("QP1388", "Akasa Air", "Goa", "GOI", "Mumbai", "BOM", d5, LocalTime.of(9, 20), LocalTime.of(10, 35), "T1", "Gate B2", "3100.00", 25, "ECONOMY"),

            // Delhi <-> Bengaluru
            onTime("AI506", "Air India", "Delhi", "DEL", "Bengaluru", "BLR", d1, LocalTime.of(19, 30), LocalTime.of(22, 20), "T3", "Gate B6", "6450.00", 29, "ECONOMY,PREMIUM_ECONOMY,BUSINESS,FIRST_CLASS"),
            onTime("6E6184", "IndiGo", "Delhi", "DEL", "Bengaluru", "BLR", d2, LocalTime.of(8, 15), LocalTime.of(11, 5), "T1", "Gate A4", "5900.00", 38, "ECONOMY,PREMIUM_ECONOMY"),
            onTime("QP1302", "Akasa Air", "Bengaluru", "BLR", "Delhi", "DEL", d1, LocalTime.of(9, 15), LocalTime.of(12, 5), "T1", "Gate A10", "5400.00", 35, "ECONOMY"),
            onTime("IX1220", "Air India Express", "Bengaluru", "BLR", "Delhi", "DEL", d3, LocalTime.of(17, 45), LocalTime.of(20, 40), "T2", "Gate C8", "5150.00", 41, "ECONOMY"),

            // Delhi <-> Chennai
            onTime("AI429", "Air India", "Delhi", "DEL", "Chennai", "MAA", d1, LocalTime.of(7, 0), LocalTime.of(9, 50), "T3", "Gate A1", "6100.00", 24, "ECONOMY,PREMIUM_ECONOMY,BUSINESS"),
            onTime("6E2714", "IndiGo", "Delhi", "DEL", "Chennai", "MAA", d2, LocalTime.of(15, 20), LocalTime.of(18, 10), "T1", "Gate B10", "5650.00", 36, "ECONOMY,PREMIUM_ECONOMY"),
            onTime("AI440", "Air India", "Chennai", "MAA", "Delhi", "DEL", d1, LocalTime.of(10, 40), LocalTime.of(13, 30), "T4", "Gate C1", "6200.00", 21, "ECONOMY,PREMIUM_ECONOMY,BUSINESS"),
            onTime("SG218", "SpiceJet", "Chennai", "MAA", "Delhi", "DEL", d3, LocalTime.of(18, 5), LocalTime.of(20, 55), "T1", "Gate D6", "5300.00", 9, "ECONOMY"),

            // Delhi <-> Hyderabad
            onTime("6E2094", "IndiGo", "Delhi", "DEL", "Hyderabad", "HYD", d1, LocalTime.of(16, 40), LocalTime.of(18, 55), "T2", "Gate C1", "4950.00", 45, "ECONOMY,PREMIUM_ECONOMY"),
            onTime("SG412", "SpiceJet", "Delhi", "DEL", "Hyderabad", "HYD", d2, LocalTime.of(7, 50), LocalTime.of(10, 5), "T3", "Gate D2", "4500.00", 33, "ECONOMY"),
            onTime("AI544", "Air India", "Hyderabad", "HYD", "Delhi", "DEL", d1, LocalTime.of(10, 5), LocalTime.of(12, 20), "T1", "Gate A5", "5250.00", 27, "ECONOMY,PREMIUM_ECONOMY,BUSINESS"),
            onTime("IX1502", "Air India Express", "Hyderabad", "HYD", "Delhi", "DEL", d3, LocalTime.of(20, 15), LocalTime.of(22, 35), "T1", "Gate B7", "4650.00", 39, "ECONOMY"),

            // Mumbai <-> Kolkata
            onTime("AI774", "Air India", "Mumbai", "BOM", "Kolkata", "CCU", d1, LocalTime.of(17, 10), LocalTime.of(19, 55), "T2", "Gate A12", "5950.00", 20, "ECONOMY,PREMIUM_ECONOMY,BUSINESS"),
            onTime("6E6102", "IndiGo", "Mumbai", "BOM", "Kolkata", "CCU", d2, LocalTime.of(6, 30), LocalTime.of(9, 15), "T2", "Gate B6", "5450.00", 37, "ECONOMY,PREMIUM_ECONOMY"),
            onTime("6E6101", "IndiGo", "Kolkata", "CCU", "Mumbai", "BOM", d1, LocalTime.of(8, 20), LocalTime.of(11, 10), "T2", "Gate B4", "5600.00", 33, "ECONOMY,PREMIUM_ECONOMY"),
            onTime("IX1620", "Air India Express", "Kolkata", "CCU", "Mumbai", "BOM", d3, LocalTime.of(19, 0), LocalTime.of(21, 50), "T2", "Gate C4", "5100.00", 28, "ECONOMY"),

            // Mumbai <-> Ahmedabad
            onTime("QP1450", "Akasa Air", "Mumbai", "BOM", "Ahmedabad", "AMD", d1, LocalTime.of(20, 30), LocalTime.of(21, 50), "T1", "Gate A6", "2750.00", 46, "ECONOMY"),
            onTime("6E183", "IndiGo", "Mumbai", "BOM", "Ahmedabad", "AMD", d2, LocalTime.of(7, 15), LocalTime.of(8, 35), "T2", "Gate B9", "2950.00", 51, "ECONOMY"),
            onTime("6E182", "IndiGo", "Ahmedabad", "AMD", "Mumbai", "BOM", d1, LocalTime.of(9, 0), LocalTime.of(10, 20), "T1", "Gate B2", "2850.00", 50, "ECONOMY"),
            onTime("AI614", "Air India", "Ahmedabad", "AMD", "Mumbai", "BOM", d3, LocalTime.of(18, 10), LocalTime.of(19, 30), "T1", "Gate A3", "3300.00", 18, "ECONOMY,PREMIUM_ECONOMY"),

            // Pune <-> Delhi
            onTime("AI850", "Air India", "Pune", "PNQ", "Delhi", "DEL", d1, LocalTime.of(7, 30), LocalTime.of(9, 40), "T1", "Gate A1", "4900.00", 25, "ECONOMY,PREMIUM_ECONOMY,BUSINESS"),
            onTime("6E2311", "IndiGo", "Pune", "PNQ", "Delhi", "DEL", d2, LocalTime.of(14, 50), LocalTime.of(17, 5), "T1", "Gate B4", "4700.00", 34, "ECONOMY"),
            onTime("SG942", "SpiceJet", "Delhi", "DEL", "Pune", "PNQ", d1, LocalTime.of(19, 0), LocalTime.of(21, 15), "T3", "Gate D3", "4650.00", 37, "ECONOMY"),
            onTime("QP1604", "Akasa Air", "Delhi", "DEL", "Pune", "PNQ", d3, LocalTime.of(10, 25), LocalTime.of(12, 40), "T1", "Gate A8", "4450.00", 6, "ECONOMY"),

            // Bengaluru <-> Kochi
            onTime("6E6421", "IndiGo", "Bengaluru", "BLR", "Kochi", "COK", d1, LocalTime.of(15, 20), LocalTime.of(16, 35), "T1", "Gate B7", "3250.00", 42, "ECONOMY,PREMIUM_ECONOMY"),
            onTime("IX1131", "Air India Express", "Bengaluru", "BLR", "Kochi", "COK", d2, LocalTime.of(8, 40), LocalTime.of(9, 55), "T2", "Gate C2", "2990.00", 36, "ECONOMY"),
            onTime("IX1130", "Air India Express", "Kochi", "COK", "Bengaluru", "BLR", d1, LocalTime.of(11, 45), LocalTime.of(13, 0), "T1", "Gate C5", "3100.00", 39, "ECONOMY"),
            onTime("6E6422", "IndiGo", "Kochi", "COK", "Bengaluru", "BLR", d3, LocalTime.of(18, 15), LocalTime.of(19, 30), "T1", "Gate A9", "3350.00", 29, "ECONOMY"),

            // Chennai <-> Hyderabad
            onTime("6E712", "IndiGo", "Chennai", "MAA", "Hyderabad", "HYD", d1, LocalTime.of(9, 10), LocalTime.of(10, 25), "T1", "Gate B3", "2900.00", 44, "ECONOMY"),
            onTime("SG308", "SpiceJet", "Chennai", "MAA", "Hyderabad", "HYD", d2, LocalTime.of(17, 30), LocalTime.of(18, 45), "T1", "Gate D1", "2750.00", 31, "ECONOMY"),
            onTime("AI548", "Air India", "Hyderabad", "HYD", "Chennai", "MAA", d1, LocalTime.of(13, 20), LocalTime.of(14, 35), "T1", "Gate A4", "3400.00", 22, "ECONOMY,PREMIUM_ECONOMY"),
            onTime("6E715", "IndiGo", "Hyderabad", "HYD", "Chennai", "MAA", d5, LocalTime.of(20, 45), LocalTime.of(22, 0), "T1", "Gate B8", "2950.00", 40, "ECONOMY"),

            // Mumbai <-> Jaipur
            onTime("6E492", "IndiGo", "Mumbai", "BOM", "Jaipur", "JAI", d1, LocalTime.of(8, 30), LocalTime.of(10, 20), "T2", "Gate A7", "4150.00", 33, "ECONOMY,PREMIUM_ECONOMY"),
            onTime("SG2972", "SpiceJet", "Mumbai", "BOM", "Jaipur", "JAI", d2, LocalTime.of(16, 15), LocalTime.of(18, 5), "T1", "Gate D5", "3850.00", 27, "ECONOMY"),
            onTime("AI612", "Air India", "Jaipur", "JAI", "Mumbai", "BOM", d1, LocalTime.of(12, 10), LocalTime.of(14, 0), "T2", "Gate C3", "4450.00", 19, "ECONOMY,PREMIUM_ECONOMY,BUSINESS"),
            onTime("QP1510", "Akasa Air", "Jaipur", "JAI", "Mumbai", "BOM", d7, LocalTime.of(19, 40), LocalTime.of(21, 30), "T1", "Gate A2", "3750.00", 38, "ECONOMY"),

            // Delhi <-> Lucknow
            onTime("6E2105", "IndiGo", "Delhi", "DEL", "Lucknow", "LKO", d1, LocalTime.of(7, 45), LocalTime.of(8, 55), "T1", "Gate B1", "2650.00", 47, "ECONOMY"),
            onTime("AI411", "Air India", "Delhi", "DEL", "Lucknow", "LKO", d2, LocalTime.of(15, 30), LocalTime.of(16, 40), "T3", "Gate A6", "3150.00", 23, "ECONOMY,PREMIUM_ECONOMY"),
            onTime("IX1804", "Air India Express", "Lucknow", "LKO", "Delhi", "DEL", d1, LocalTime.of(10, 20), LocalTime.of(11, 30), "T1", "Gate C7", "2550.00", 41, "ECONOMY"),
            onTime("6E2108", "IndiGo", "Lucknow", "LKO", "Delhi", "DEL", d7, LocalTime.of(18, 50), LocalTime.of(20, 0), "T1", "Gate B5", "2700.00", 35, "ECONOMY"),

            // Bengaluru <-> Goa
            onTime("QP1390", "Akasa Air", "Bengaluru", "BLR", "Goa", "GOI", d1, LocalTime.of(10, 15), LocalTime.of(11, 30), "T1", "Gate A5", "3050.00", 32, "ECONOMY"),
            onTime("6E6302", "IndiGo", "Bengaluru", "BLR", "Goa", "GOI", d2, LocalTime.of(17, 25), LocalTime.of(18, 40), "T1", "Gate B11", "3350.00", 9, "ECONOMY,PREMIUM_ECONOMY"),
            onTime("AI684", "Air India", "Goa", "GOI", "Bengaluru", "BLR", d1, LocalTime.of(13, 10), LocalTime.of(14, 25), "T1", "Gate C6", "3650.00", 26, "ECONOMY,PREMIUM_ECONOMY"),
            onTime("SG3704", "SpiceJet", "Goa", "GOI", "Bengaluru", "BLR", d5, LocalTime.of(20, 0), LocalTime.of(21, 15), "T1", "Gate D4", "2950.00", 44, "ECONOMY")
        ));

        for (Flight candidate : catalog) {
            Flight saved = flightRepository.findByFlightNumberIgnoreCase(candidate.getFlightNumber())
                .orElseGet(() -> {
                    Flight f = flightRepository.save(candidate);
                    historyRepository.save(
                        FlightStatusHistory.builder()
                            .flight(f)
                            .status(f.getCurrentStatus())
                            .statusDisplay(f.getStatusDisplay())
                            .delayMinutes(f.getDelayMinutes())
                            .reason(f.getDelayReason() != null ? f.getDelayReason() : f.getCancellationReason())
                            .estimatedArrival(f.getEstimatedArrival())
                            .recordedAt(LocalDateTime.now())
                            .build()
                    );
                    return f;
                });

            seedPriceHistoryForFlight(saved);
        }
    }

    private void seedPriceHistoryForFlight(Flight flight) {
        if (priceHistoryRepository.existsByFlightId(flight.getId())) {
            return;
        }
        List<FlightPriceHistory> entries = new ArrayList<>();
        BigDecimal base = flight.getBasePrice();
        long seed = Math.abs(flight.getFlightNumber().hashCode());

        // Deterministic 30-day price history (one entry per day)
        for (int daysAgo = 29; daysAgo >= 0; daysAgo--) {
            LocalDateTime ts = LocalDateTime.now().minusDays(daysAgo).withHour(10).withMinute(0).withSecond(0).withNano(0);
            int wave = (int) ((seed + daysAgo * 7L) % 5);
            BigDecimal demandMult = switch (wave) {
                case 0 -> new BigDecimal("0.92");
                case 1 -> new BigDecimal("1.00");
                case 2 -> new BigDecimal("1.08");
                case 3 -> new BigDecimal("1.12");
                default -> new BigDecimal("1.05");
            };
            BigDecimal seasonalMult = (daysAgo % 11 == 0) ? new BigDecimal("1.15") : BigDecimal.ONE;
            BigDecimal availMult = (daysAgo < 3 && flight.getAvailableSeats() <= 10)
                ? new BigDecimal("1.05")
                : BigDecimal.ONE;

            BigDecimal calc = base.multiply(demandMult).multiply(seasonalMult).multiply(availMult)
                .setScale(2, RoundingMode.HALF_UP);
            String reason = seasonalMult.compareTo(BigDecimal.ONE) > 0
                ? "Seasonal travel demand"
                : demandMult.compareTo(BigDecimal.ONE) > 0
                ? "Route demand fluctuation"
                : "Normal demand";

            entries.add(FlightPriceHistory.builder()
                .flight(flight)
                .cabinClass("ECONOMY")
                .baseFare(base)
                .calculatedFare(calc)
                .demandMultiplier(demandMult)
                .seasonalMultiplier(seasonalMult)
                .availabilityMultiplier(availMult)
                .reason(reason)
                .recordedAt(ts)
                .build());
        }
        priceHistoryRepository.saveAll(entries);
    }

    private Flight onTime(
        String flightNumber, String airline, String originCity, String originCode,
        String destCity, String destCode, LocalDate date, LocalTime depTime, LocalTime arrTime,
        String terminal, String gate, String price, int seats, String cabinClasses
    ) {
        return buildFlight(
            flightNumber, airline, originCity, originCode, destCity, destCode,
            date, depTime, arrTime, FlightStatusEnum.ON_TIME, "On Time",
            0, null, null, terminal, gate, 0, price, seats, cabinClasses
        );
    }

    private Flight buildFlight(
        String flightNumber, String airline, String originCity, String originCode,
        String destCity, String destCode, LocalDate date, LocalTime depTime, LocalTime arrTime,
        FlightStatusEnum status, String statusDisplay, int delayMinutes, String delayReason,
        String cancellationReason, String terminal, String gate, int progress,
        String price, int seats, String cabinClasses
    ) {
        LocalDateTime schedDep = LocalDateTime.of(date, depTime);
        LocalDateTime schedArr = LocalDateTime.of(date, arrTime);
        if (!schedArr.isAfter(schedDep)) {
            schedArr = schedArr.plusDays(1);
        }
        int durationMinutes = (int) Duration.between(schedDep, schedArr).toMinutes();
        LocalDateTime revDep = status == FlightStatusEnum.CANCELLED ? null : schedDep.plusMinutes(delayMinutes);
        LocalDateTime estArr = status == FlightStatusEnum.CANCELLED ? null : schedArr.plusMinutes(delayMinutes);

        return Flight.builder()
            .flightNumber(flightNumber)
            .airline(airline)
            .originCity(originCity)
            .originCode(originCode)
            .destinationCity(destCity)
            .destinationCode(destCode)
            .scheduledDeparture(schedDep)
            .revisedDeparture(revDep)
            .scheduledArrival(schedArr)
            .estimatedArrival(estArr)
            .currentStatus(status)
            .statusDisplay(statusDisplay)
            .delayMinutes(delayMinutes)
            .delayReason(delayReason)
            .cancellationReason(cancellationReason)
            .terminal(terminal)
            .gate(gate)
            .progressPercentage(progress)
            .eventVersion(1L)
            .lastUpdatedAt(LocalDateTime.now())
            .basePrice(new BigDecimal(price))
            .availableSeats(seats)
            .cabinClasses(cabinClasses)
            .durationMinutes(durationMinutes)
            .searchCount(0)
            .build();
    }
}
