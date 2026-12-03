package com.makemytour.pricing.controller;

import com.makemytour.pricing.dto.PricingDtos.*;
import com.makemytour.pricing.service.DynamicPricingService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/pricing")
@PreAuthorize("hasRole('ADMIN')")
public class AdminPricingController {

    private final DynamicPricingService pricingService;

    public AdminPricingController(DynamicPricingService pricingService) {
        this.pricingService = pricingService;
    }

    @GetMapping("/rules")
    public ResponseEntity<PricingRuleDto> getRules() {
        return ResponseEntity.ok(pricingService.getRuleDto());
    }

    @PutMapping("/rules")
    public ResponseEntity<PricingRuleDto> updateRules(@Valid @RequestBody UpdatePricingRuleRequest request) {
        return ResponseEntity.ok(pricingService.updateRules(request));
    }

    @PostMapping("/reset")
    public ResponseEntity<PricingRuleDto> resetRules() {
        return ResponseEntity.ok(pricingService.resetRules());
    }

    @GetMapping("/holidays")
    public ResponseEntity<List<HolidayDto>> listHolidays() {
        return ResponseEntity.ok(pricingService.listHolidays());
    }

    @PostMapping("/holidays")
    public ResponseEntity<HolidayDto> createHoliday(@Valid @RequestBody CreateHolidayRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(pricingService.createHoliday(request));
    }

    @DeleteMapping("/holidays/{id}")
    public ResponseEntity<Void> deleteHoliday(@PathVariable Long id) {
        pricingService.deleteHoliday(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/history/{flightId}")
    public ResponseEntity<PriceHistoryResponseDto> inspectHistory(
        @PathVariable Long flightId,
        @RequestParam(defaultValue = "30") int days,
        @RequestParam(defaultValue = "ECONOMY") String cabinClass
    ) {
        return ResponseEntity.ok(pricingService.getFlightHistory(flightId, cabinClass, days));
    }
}
