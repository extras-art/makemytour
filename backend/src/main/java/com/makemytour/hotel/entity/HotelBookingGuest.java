package com.makemytour.hotel.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "hotel_booking_guests")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class HotelBookingGuest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "booking_id", nullable = false)
    private HotelBooking booking;

    @Column(name = "guest_name", nullable = false, length = 120)
    private String guestName;

    @Column(length = 160)
    private String email;

    @Column(length = 30)
    private String phone;

    @Column(name = "guest_type", nullable = false, length = 24)
    @Builder.Default
    private String guestType = "ADULT";

    @Column(name = "room_number", nullable = false)
    @Builder.Default
    private int roomNumber = 1;
}
