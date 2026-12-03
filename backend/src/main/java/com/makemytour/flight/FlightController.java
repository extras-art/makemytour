package com.makemytour.flight;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/flights")
public class FlightController {

    private final FlightSearchService flightSearchService;

    public FlightController(FlightSearchService flightSearchService) {
        this.flightSearchService = flightSearchService;
    }

    @GetMapping("/search")
    public ResponseEntity<List<FlightSearchResultDto>> searchFlights(
        @RequestParam(required = false) String origin,
        @RequestParam(required = false) String destination,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate departureDate,
        @RequestParam(defaultValue = "1") int passengers,
        @RequestParam(defaultValue = "ECONOMY") String cabinClass,
        @RequestParam(defaultValue = "price") String sortBy,
        @RequestParam(defaultValue = "asc") String sortDir
    ) {
        return ResponseEntity.ok(
            flightSearchService.searchFlights(origin, destination, departureDate, passengers, cabinClass, sortBy, sortDir)
        );
    }

    @GetMapping("/airports")
    public ResponseEntity<List<Map<String, String>>> getAirports() {
        return ResponseEntity.ok(flightSearchService.getAvailableAirports());
    }

    @GetMapping("/{id}")
    public ResponseEntity<FlightSearchResultDto> getFlightById(
        @PathVariable Long id,
        @RequestParam(defaultValue = "ECONOMY") String cabinClass
    ) {
        return ResponseEntity.ok(flightSearchService.getFlightById(id, cabinClass));
    }
}
