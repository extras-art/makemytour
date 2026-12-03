package com.makemytour.pricing.service;

import com.makemytour.common.BadRequestException;
import com.makemytour.common.ResourceNotFoundException;
import com.makemytour.flight.Flight;
import com.makemytour.flight.FlightRepository;
import com.makemytour.pricing.dto.PricingDtos.*;
import com.makemytour.pricing.entity.FlightPriceHistory;
import com.makemytour.pricing.entity.HolidayCalendar;
import com.makemytour.pricing.entity.PricingRule;
import com.makemytour.pricing.event.PricingUpdatedEvent;
import com.makemytour.pricing.repository.FlightPriceHistoryRepository;
import com.makemytour.pricing.repository.HolidayCalendarRepository;
import com.makemytour.pricing.repository.PricingRuleRepository;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;

@Service
public class DynamicPricingService {

    private final PricingRuleRepository ruleRepository;
    private final HolidayCalendarRepository holidayRepository;
    private final FlightPriceHistoryRepository historyRepository;
    private final FlightRepository flightRepository;
    private final ApplicationEventPublisher eventPublisher;

    public DynamicPricingService(
        PricingRuleRepository ruleRepository,
        HolidayCalendarRepository holidayRepository,
        FlightPriceHistoryRepository historyRepository,
        FlightRepository flightRepository,
        ApplicationEventPublisher eventPublisher
    ) {
        this.ruleRepository = ruleRepository;
        this.holidayRepository = holidayRepository;
        this.historyRepository = historyRepository;
        this.flightRepository = flightRepository;
        this.eventPublisher = eventPublisher;
    }

    public PricingRule getActiveRule() {
        return ruleRepository.findByRuleKey("DEFAULT")
            .orElseGet(() -> PricingRule.builder().ruleKey("DEFAULT").updatedAt(LocalDateTime.now()).build());
    }

    public BigDecimal cabinMultiplier(String cabinClass) {
        String norm = normalizeCabin(cabinClass);
        return switch (norm) {
            case "PREMIUM_ECONOMY" -> new BigDecimal("1.45");
            case "BUSINESS" -> new BigDecimal("2.40");
            case "FIRST_CLASS" -> new BigDecimal("3.80");
            default -> BigDecimal.ONE;
        };
    }

    public String normalizeCabin(String raw) {
        if (raw == null || raw.isBlank()) return "ECONOMY";
        return raw.trim().toUpperCase().replace(" ", "_");
    }

    public PriceBreakdownDto calculateBreakdown(Flight flight, String cabinClass) {
        PricingRule rule = getActiveRule();
        List<HolidayCalendar> holidays = ( !rule.isForceHolidayMode() && flight.getScheduledDeparture() != null )
            ? holidayRepository.findActiveHolidaysOn(flight.getScheduledDeparture().toLocalDate())
            : List.of();
        return calculateBreakdown(flight, cabinClass, rule, holidays);
    }

    public PriceBreakdownDto calculateBreakdown(
        Flight flight,
        String cabinClass,
        PricingRule rule,
        List<HolidayCalendar> holidaysOnDate
    ) {
        String normCabin = normalizeCabin(cabinClass);
        BigDecimal baseFare = flight.getBasePrice().multiply(cabinMultiplier(normCabin)).setScale(2, RoundingMode.HALF_UP);

        List<PricingFactorDto> factors = new ArrayList<>();

        // 1. Seasonal / Holiday Multiplier
        BigDecimal seasonalMult = BigDecimal.ONE;
        String seasonalReason = null;
        if (rule.isForceHolidayMode()) {
            seasonalMult = rule.getHolidayMultiplier();
            seasonalReason = "Holiday pricing scenario active";
        } else if (flight.getScheduledDeparture() != null && holidaysOnDate != null) {
            LocalDate depDate = flight.getScheduledDeparture().toLocalDate();
            for (HolidayCalendar h : holidaysOnDate) {
                if (h.isActive()
                    && (h.getStartDate() == null || !depDate.isBefore(h.getStartDate()))
                    && (h.getEndDate() == null || !depDate.isAfter(h.getEndDate()))) {
                    seasonalMult = h.getMultiplier() != null ? h.getMultiplier() : rule.getHolidayMultiplier();
                    seasonalReason = h.getHolidayName() + " travel period";
                    break;
                }
            }
        }
        if (seasonalMult.compareTo(BigDecimal.ONE) > 0) {
            factors.add(PricingFactorDto.builder()
                .label("Holiday / Seasonal Adjustment")
                .adjustmentPercent(toPercent(seasonalMult))
                .multiplier(seasonalMult)
                .reason(seasonalReason)
                .build());
        }

        // 2. Demand Multiplier (deterministic: admin forceHighDemandMode OR searchCount >= 5 OR departing within 2 days)
        BigDecimal demandMult = BigDecimal.ONE;
        String demandReason = null;
        long daysUntilDep = flight.getScheduledDeparture() != null
            ? ChronoUnit.DAYS.between(LocalDate.now(), flight.getScheduledDeparture().toLocalDate())
            : 7;

        if (rule.isForceHighDemandMode()) {
            demandMult = rule.getPeakDemandMultiplier();
            demandReason = "High route demand scenario active";
        } else if (flight.getSearchCount() >= 5 || (daysUntilDep >= 0 && daysUntilDep <= 1)) {
            demandMult = rule.getPeakDemandMultiplier();
            demandReason = daysUntilDep <= 1 ? "Last-minute departure window" : "High recent route search volume";
        }
        if (demandMult.compareTo(BigDecimal.ONE) > 0) {
            factors.add(PricingFactorDto.builder()
                .label("Demand Adjustment")
                .adjustmentPercent(toPercent(demandMult))
                .multiplier(demandMult)
                .reason(demandReason)
                .build());
        }

        // 3. Seat Availability Multiplier
        BigDecimal availabilityMult = BigDecimal.ONE;
        if (flight.getAvailableSeats() > 0 && flight.getAvailableSeats() <= rule.getLowSeatThreshold()) {
            availabilityMult = rule.getLowSeatMultiplier();
            factors.add(PricingFactorDto.builder()
                .label("Low Seat Availability")
                .adjustmentPercent(toPercent(availabilityMult))
                .multiplier(availabilityMult)
                .reason("Only " + flight.getAvailableSeats() + " seats remaining")
                .build());
        }

        // Combined multiplicative adjustment clamped to [minMultiplier, maxMultiplier]
        BigDecimal rawCombined = seasonalMult.multiply(demandMult).multiply(availabilityMult);
        BigDecimal combined = rawCombined
            .max(rule.getMinMultiplier())
            .min(rule.getMaxMultiplier())
            .setScale(2, RoundingMode.HALF_UP);

        BigDecimal currentFare = baseFare.multiply(combined).setScale(2, RoundingMode.HALF_UP);
        BigDecimal dynamicAdjustment = currentFare.subtract(baseFare).setScale(2, RoundingMode.HALF_UP);
        BigDecimal minBoundaryFare = baseFare.multiply(rule.getMinMultiplier()).setScale(2, RoundingMode.HALF_UP);
        BigDecimal maxBoundaryFare = baseFare.multiply(rule.getMaxMultiplier()).setScale(2, RoundingMode.HALF_UP);
        int changePercent = baseFare.compareTo(BigDecimal.ZERO) > 0
            ? dynamicAdjustment.multiply(BigDecimal.valueOf(100)).divide(baseFare, 0, RoundingMode.HALF_UP).intValue()
            : 0;

        if (factors.isEmpty()) {
            factors.add(PricingFactorDto.builder()
                .label("Normal Demand")
                .adjustmentPercent(0)
                .multiplier(BigDecimal.ONE)
                .reason("Standard base fare with no surge adjustments")
                .build());
        }

        return PriceBreakdownDto.builder()
            .flightId(flight.getId())
            .flightNumber(flight.getFlightNumber())
            .cabinClass(normCabin)
            .baseFare(baseFare)
            .demandMultiplier(demandMult)
            .seasonalMultiplier(seasonalMult)
            .availabilityMultiplier(availabilityMult)
            .combinedMultiplier(combined)
            .dynamicAdjustment(dynamicAdjustment)
            .currentFare(currentFare)
            .minBoundaryFare(minBoundaryFare)
            .maxBoundaryFare(maxBoundaryFare)
            .priceChangePercent(changePercent)
            .factors(factors)
            .build();
    }

    public PriceBreakdownDto getBreakdownForFlight(Long flightId, String cabinClass) {
        Flight flight = flightRepository.findById(flightId)
            .orElseThrow(() -> new ResourceNotFoundException("Flight not found with id: " + flightId));
        return calculateBreakdown(flight, cabinClass);
    }

    public PriceHistoryResponseDto getFlightHistory(Long flightId, String cabinClass, int days) {
        int clampedDays = (days == 7 || days == 14 || days == 30) ? days : 14;
        Flight flight = flightRepository.findById(flightId)
            .orElseThrow(() -> new ResourceNotFoundException("Flight not found with id: " + flightId));

        String normCabin = normalizeCabin(cabinClass);
        BigDecimal cabinMult = cabinMultiplier(normCabin);
        LocalDateTime cutoff = LocalDateTime.now().minusDays(clampedDays);

        List<FlightPriceHistory> records = historyRepository
            .findByFlightIdAndCabinClassAndRecordedAtAfterOrderByRecordedAtAsc(flightId, "ECONOMY", cutoff);

        List<PriceHistoryPointDto> points = records.stream()
            .map(r -> PriceHistoryPointDto.builder()
                .date(r.getRecordedAt().toLocalDate().toString())
                .baseFare(r.getBaseFare().multiply(cabinMult).setScale(2, RoundingMode.HALF_UP))
                .calculatedFare(r.getCalculatedFare().multiply(cabinMult).setScale(2, RoundingMode.HALF_UP))
                .reason(r.getReason())
                .recordedAt(r.getRecordedAt())
                .build())
            .toList();

        PriceBreakdownDto current = calculateBreakdown(flight, normCabin);
        BigDecimal min = points.stream().map(PriceHistoryPointDto::getCalculatedFare).min(BigDecimal::compareTo).orElse(current.getCurrentFare());
        BigDecimal max = points.stream().map(PriceHistoryPointDto::getCalculatedFare).max(BigDecimal::compareTo).orElse(current.getCurrentFare());
        BigDecimal avg = points.isEmpty()
            ? current.getCurrentFare()
            : points.stream().map(PriceHistoryPointDto::getCalculatedFare)
                .reduce(BigDecimal.ZERO, BigDecimal::add)
                .divide(BigDecimal.valueOf(points.size()), 2, RoundingMode.HALF_UP);

        return PriceHistoryResponseDto.builder()
            .flightId(flightId)
            .flightNumber(flight.getFlightNumber())
            .cabinClass(normCabin)
            .days(clampedDays)
            .currentPrice(current.getCurrentFare())
            .minPrice(min)
            .maxPrice(max)
            .averagePrice(avg)
            .points(points)
            .build();
    }

    @Transactional
    public void recordHistoryIfMeaningfulChange(Flight flight) {
        PriceBreakdownDto breakdown = calculateBreakdown(flight, "ECONOMY");
        var latestOpt = historyRepository.findTopByFlightIdAndCabinClassOrderByRecordedAtDesc(flight.getId(), "ECONOMY");
        if (latestOpt.isPresent() && latestOpt.get().getCalculatedFare().compareTo(breakdown.getCurrentFare()) == 0) {
            return;
        }
        String reason = breakdown.getFactors().stream()
            .map(PricingFactorDto::getReason)
            .findFirst()
            .orElse("Pricing rule update");

        historyRepository.save(FlightPriceHistory.builder()
            .flight(flight)
            .cabinClass("ECONOMY")
            .baseFare(breakdown.getBaseFare())
            .calculatedFare(breakdown.getCurrentFare())
            .demandMultiplier(breakdown.getDemandMultiplier())
            .seasonalMultiplier(breakdown.getSeasonalMultiplier())
            .availabilityMultiplier(breakdown.getAvailabilityMultiplier())
            .reason(reason)
            .recordedAt(LocalDateTime.now())
            .build());
    }

    public PricingRuleDto getRuleDto() {
        return toRuleDto(getActiveRule());
    }

    @Transactional
    public PricingRuleDto updateRules(UpdatePricingRuleRequest req) {
        PricingRule rule = ruleRepository.findByRuleKey("DEFAULT")
            .orElseGet(() -> PricingRule.builder().ruleKey("DEFAULT").build());

        if (req.getHolidayMultiplier() != null) rule.setHolidayMultiplier(req.getHolidayMultiplier());
        if (req.getPeakDemandMultiplier() != null) rule.setPeakDemandMultiplier(req.getPeakDemandMultiplier());
        if (req.getLowSeatMultiplier() != null) rule.setLowSeatMultiplier(req.getLowSeatMultiplier());
        if (req.getLowSeatThreshold() != null) rule.setLowSeatThreshold(req.getLowSeatThreshold());
        if (req.getMinMultiplier() != null) rule.setMinMultiplier(req.getMinMultiplier());
        if (req.getMaxMultiplier() != null) rule.setMaxMultiplier(req.getMaxMultiplier());
        if (req.getForceHolidayMode() != null) rule.setForceHolidayMode(req.getForceHolidayMode());
        if (req.getForceHighDemandMode() != null) rule.setForceHighDemandMode(req.getForceHighDemandMode());
        if (req.getPassengerServiceFee() != null) rule.setPassengerServiceFee(req.getPassengerServiceFee());
        if (req.getConvenienceFee() != null) rule.setConvenienceFee(req.getConvenienceFee());
        if (req.getGstRatePercent() != null) rule.setGstRatePercent(req.getGstRatePercent());

        if (rule.getMinMultiplier().compareTo(rule.getMaxMultiplier()) > 0) {
            throw new BadRequestException("Minimum multiplier cannot exceed maximum multiplier.");
        }

        rule = ruleRepository.save(rule);
        // Record updated pricing snapshot for flights where fare changed
        flightRepository.findAll().forEach(this::recordHistoryIfMeaningfulChange);
        eventPublisher.publishEvent(new PricingUpdatedEvent("Admin updated pricing rules", LocalDateTime.now()));
        return toRuleDto(rule);
    }

    @Transactional
    public PricingRuleDto resetRules() {
        PricingRule rule = ruleRepository.findByRuleKey("DEFAULT")
            .orElseGet(() -> PricingRule.builder().ruleKey("DEFAULT").build());
        rule.setHolidayMultiplier(new BigDecimal("1.20"));
        rule.setPeakDemandMultiplier(new BigDecimal("1.10"));
        rule.setLowSeatMultiplier(new BigDecimal("1.05"));
        rule.setLowSeatThreshold(10);
        rule.setMinMultiplier(new BigDecimal("0.85"));
        rule.setMaxMultiplier(new BigDecimal("1.60"));
        rule.setForceHolidayMode(false);
        rule.setForceHighDemandMode(false);
        rule.setPassengerServiceFee(new BigDecimal("300.00"));
        rule.setConvenienceFee(new BigDecimal("149.00"));
        rule.setGstRatePercent(new BigDecimal("5.00"));
        rule = ruleRepository.save(rule);
        flightRepository.findAll().forEach(this::recordHistoryIfMeaningfulChange);
        eventPublisher.publishEvent(new PricingUpdatedEvent("Admin reset pricing rules", LocalDateTime.now()));
        return toRuleDto(rule);
    }

    public List<HolidayDto> listHolidays() {
        return holidayRepository.findAllByOrderByStartDateAsc().stream()
            .map(h -> HolidayDto.builder()
                .id(h.getId())
                .holidayName(h.getHolidayName())
                .startDate(h.getStartDate())
                .endDate(h.getEndDate())
                .multiplier(h.getMultiplier())
                .active(h.isActive())
                .build())
            .toList();
    }

    @Transactional
    public HolidayDto createHoliday(CreateHolidayRequest req) {
        if (req.getEndDate().isBefore(req.getStartDate())) {
            throw new BadRequestException("End date cannot be before start date.");
        }
        HolidayCalendar saved = holidayRepository.save(HolidayCalendar.builder()
            .holidayName(req.getHolidayName().trim())
            .startDate(req.getStartDate())
            .endDate(req.getEndDate())
            .multiplier(req.getMultiplier() != null ? req.getMultiplier() : new BigDecimal("1.20"))
            .active(true)
            .build());
        flightRepository.findAll().forEach(this::recordHistoryIfMeaningfulChange);
        eventPublisher.publishEvent(new PricingUpdatedEvent("Holiday calendar updated", LocalDateTime.now()));
        return HolidayDto.builder()
            .id(saved.getId())
            .holidayName(saved.getHolidayName())
            .startDate(saved.getStartDate())
            .endDate(saved.getEndDate())
            .multiplier(saved.getMultiplier())
            .active(saved.isActive())
            .build();
    }

    @Transactional
    public void deleteHoliday(Long id) {
        if (!holidayRepository.existsById(id)) {
            throw new ResourceNotFoundException("Holiday not found: " + id);
        }
        holidayRepository.deleteById(id);
        flightRepository.findAll().forEach(this::recordHistoryIfMeaningfulChange);
        eventPublisher.publishEvent(new PricingUpdatedEvent("Holiday calendar updated", LocalDateTime.now()));
    }

    private PricingRuleDto toRuleDto(PricingRule r) {
        return PricingRuleDto.builder()
            .holidayMultiplier(r.getHolidayMultiplier())
            .peakDemandMultiplier(r.getPeakDemandMultiplier())
            .lowSeatMultiplier(r.getLowSeatMultiplier())
            .lowSeatThreshold(r.getLowSeatThreshold())
            .minMultiplier(r.getMinMultiplier())
            .maxMultiplier(r.getMaxMultiplier())
            .forceHolidayMode(r.isForceHolidayMode())
            .forceHighDemandMode(r.isForceHighDemandMode())
            .passengerServiceFee(r.getPassengerServiceFee())
            .convenienceFee(r.getConvenienceFee())
            .gstRatePercent(r.getGstRatePercent())
            .build();
    }

    private int toPercent(BigDecimal mult) {
        return mult.subtract(BigDecimal.ONE).multiply(BigDecimal.valueOf(100)).setScale(0, RoundingMode.HALF_UP).intValue();
    }
}
