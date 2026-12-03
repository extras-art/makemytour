package com.makemytour.hotel.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "hotel_room_availability", uniqueConstraints = {
    @UniqueConstraint(name = "uq_hotel_room_date", columnNames = {"room_type_id", "availability_date"})
})
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class HotelRoomAvailability {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "room_type_id", nullable = false)
    private HotelRoomType roomType;

    @Column(name = "availability_date", nullable = false)
    private LocalDate availabilityDate;

    @Column(name = "available_rooms", nullable = false)
    private int availableRooms;

    @Column(name = "price_override", precision = 10, scale = 2)
    private BigDecimal priceOverride;
}
