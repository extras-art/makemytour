package com.makemytour.seat.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "aircraft_layouts")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AircraftLayout {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "layout_code", nullable = false, unique = true, length = 60)
    private String layoutCode;

    @Column(name = "aircraft_name", nullable = false, length = 120)
    private String aircraftName;

    @Column(name = "cabin_config", nullable = false, length = 80)
    private String cabinConfig;

    @Column(name = "total_rows", nullable = false)
    private int totalRows;
}
