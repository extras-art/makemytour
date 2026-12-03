package com.makemytour.seat.config;

import com.makemytour.flight.Flight;
import com.makemytour.flight.FlightRepository;
import com.makemytour.seat.entity.AircraftLayout;
import com.makemytour.seat.entity.FlightSeat;
import com.makemytour.seat.repository.AircraftLayoutRepository;
import com.makemytour.seat.repository.FlightSeatRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Component
@Order(40)
@RequiredArgsConstructor
public class SeatSeeder implements CommandLineRunner {

    private final AircraftLayoutRepository layoutRepository;
    private final FlightSeatRepository seatRepository;
    private final FlightRepository flightRepository;

    @Override
    @Transactional
    public void run(String... args) {
        AircraftLayout a320 = layoutRepository.findByLayoutCode("A320_STD_3_3")
            .orElseGet(() -> layoutRepository.save(AircraftLayout.builder()
                .layoutCode("A320_STD_3_3")
                .aircraftName("Airbus A320neo")
                .cabinConfig("3-3")
                .totalRows(16)
                .build()));

        AircraftLayout b737 = layoutRepository.findByLayoutCode("B737_MULTI_2_2_3_3")
            .orElseGet(() -> layoutRepository.save(AircraftLayout.builder()
                .layoutCode("B737_MULTI_2_2_3_3")
                .aircraftName("Boeing 737 MAX")
                .cabinConfig("2-2 / 3-3")
                .totalRows(14)
                .build()));

        AircraftLayout b787 = layoutRepository.findByLayoutCode("B787_WIDE_1_1_2_2_3_3")
            .orElseGet(() -> layoutRepository.save(AircraftLayout.builder()
                .layoutCode("B787_WIDE_1_1_2_2_3_3")
                .aircraftName("Boeing 787 Dreamliner")
                .cabinConfig("1-1 / 2-2 / 3-3")
                .totalRows(12)
                .build()));

        List<Flight> flights = flightRepository.findAll();
        List<FlightSeat> batch = new ArrayList<>();

        for (int i = 0; i < flights.size(); i++) {
            Flight f = flights.get(i);
            if (seatRepository.existsByFlightId(f.getId())) {
                continue;
            }
            AircraftLayout layout = switch (i % 3) {
                case 1 -> b737;
                case 2 -> b787;
                default -> a320;
            };
            batch.addAll(generateSeatsForFlight(f, layout, i));
        }

        if (!batch.isEmpty()) {
            seatRepository.saveAll(batch);
        }
    }

    private List<FlightSeat> generateSeatsForFlight(Flight f, AircraftLayout layout, int flightIdx) {
        List<FlightSeat> list = new ArrayList<>();
        String code = layout.getLayoutCode();

        if ("A320_STD_3_3".equals(code)) {
            List<String> cols = List.of("A", "B", "C", "D", "E", "F");
            for (int r = 1; r <= 16; r++) {
                boolean exit = (r == 10 || r == 11);
                boolean front = (r == 1 || r == 2);
                boolean nonRec = (r == 9 || r == 16);
                for (String c : cols) {
                    String pos = positionFor6Col(c);
                    String cat = exit ? "EXTRA_LEGROOM"
                        : front ? "FRONT_ROW"
                        : ("WINDOW".equals(pos) ? "WINDOW" : "AISLE".equals(pos) ? "AISLE" : "STANDARD");
                    BigDecimal price = priceForCategory(cat);
                    String status = demoStatus(flightIdx, r, c);
                    list.add(buildSeat(f, layout, r, c, "ECONOMY", cat, pos, price, exit, nonRec, status));
                }
            }
        } else if ("B737_MULTI_2_2_3_3".equals(code)) {
            for (int r = 1; r <= 14; r++) {
                if (r <= 2) {
                    for (String c : List.of("A", "C", "D", "F")) {
                        String pos = (c.equals("A") || c.equals("F")) ? "WINDOW" : "AISLE";
                        list.add(buildSeat(f, layout, r, c, "BUSINESS", "BUSINESS", pos,
                            priceForCategory("BUSINESS"), false, false, demoStatus(flightIdx, r, c)));
                    }
                } else if (r <= 4) {
                    for (String c : List.of("A", "B", "C", "D", "E", "F")) {
                        String pos = positionFor6Col(c);
                        list.add(buildSeat(f, layout, r, c, "PREMIUM_ECONOMY", "PREMIUM_ECONOMY", pos,
                            priceForCategory("PREMIUM_ECONOMY"), false, false, demoStatus(flightIdx, r, c)));
                    }
                } else {
                    boolean exit = (r == 10);
                    boolean nonRec = (r == 14);
                    for (String c : List.of("A", "B", "C", "D", "E", "F")) {
                        String pos = positionFor6Col(c);
                        String cat = exit ? "EXTRA_LEGROOM"
                            : ("WINDOW".equals(pos) ? "WINDOW" : "AISLE".equals(pos) ? "AISLE" : "STANDARD");
                        list.add(buildSeat(f, layout, r, c, "ECONOMY", cat, pos,
                            priceForCategory(cat), exit, nonRec, demoStatus(flightIdx, r, c)));
                    }
                }
            }
        } else {
            for (int r = 1; r <= 12; r++) {
                if (r == 1) {
                    for (String c : List.of("A", "F")) {
                        list.add(buildSeat(f, layout, r, c, "FIRST_CLASS", "FIRST_CLASS", "WINDOW",
                            priceForCategory("FIRST_CLASS"), false, false, demoStatus(flightIdx, r, c)));
                    }
                } else if (r <= 3) {
                    for (String c : List.of("A", "C", "D", "F")) {
                        String pos = (c.equals("A") || c.equals("F")) ? "WINDOW" : "AISLE";
                        list.add(buildSeat(f, layout, r, c, "BUSINESS", "BUSINESS", pos,
                            priceForCategory("BUSINESS"), false, false, demoStatus(flightIdx, r, c)));
                    }
                } else if (r <= 5) {
                    for (String c : List.of("A", "B", "C", "D", "E", "F")) {
                        String pos = positionFor6Col(c);
                        list.add(buildSeat(f, layout, r, c, "PREMIUM_ECONOMY", "PREMIUM_ECONOMY", pos,
                            priceForCategory("PREMIUM_ECONOMY"), false, false, demoStatus(flightIdx, r, c)));
                    }
                } else {
                    boolean exit = (r == 6);
                    boolean nonRec = (r == 12);
                    for (String c : List.of("A", "B", "C", "D", "E", "F")) {
                        String pos = positionFor6Col(c);
                        String cat = exit ? "EXTRA_LEGROOM"
                            : ("WINDOW".equals(pos) ? "WINDOW" : "AISLE".equals(pos) ? "AISLE" : "STANDARD");
                        list.add(buildSeat(f, layout, r, c, "ECONOMY", cat, pos,
                            priceForCategory(cat), exit, nonRec, demoStatus(flightIdx, r, c)));
                    }
                }
            }
        }
        return list;
    }

    private String positionFor6Col(String col) {
        if ("A".equals(col) || "F".equals(col)) return "WINDOW";
        if ("C".equals(col) || "D".equals(col)) return "AISLE";
        return "MIDDLE";
    }

    private BigDecimal priceForCategory(String category) {
        return switch (category) {
            case "FIRST_CLASS" -> new BigDecimal("4000.00");
            case "BUSINESS" -> new BigDecimal("2500.00");
            case "PREMIUM_ECONOMY" -> new BigDecimal("1000.00");
            case "EXTRA_LEGROOM" -> new BigDecimal("650.00");
            case "FRONT_ROW" -> new BigDecimal("400.00");
            case "WINDOW", "AISLE" -> new BigDecimal("250.00");
            default -> BigDecimal.ZERO.setScale(2);
        };
    }

    private String demoStatus(int flightIdx, int row, String col) {
        int hash = Math.abs((flightIdx * 31 + row * 17 + col.charAt(0) * 13) % 19);
        if (hash == 0) return "BLOCKED";
        if (hash == 2 || hash == 7 || hash == 11 || hash == 15) return "OCCUPIED";
        return "AVAILABLE";
    }

    private FlightSeat buildSeat(
        Flight f, AircraftLayout layout, int row, String letter, String cabinClass,
        String category, String pos, BigDecimal price, boolean exitRow, boolean nonRec, String status
    ) {
        return FlightSeat.builder()
            .flight(f)
            .layout(layout)
            .seatNumber(row + letter)
            .rowNumber(row)
            .seatLetter(letter)
            .cabinClass(cabinClass)
            .seatCategory(category)
            .positionType(pos)
            .price(price)
            .exitRow(exitRow)
            .nonReclining(nonRec)
            .status(status)
            .build();
    }
}
