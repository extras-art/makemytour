package com.makemytour.hotel.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "hotel_room_types")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class HotelRoomType {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "hotel_id", nullable = false)
    private Hotel hotel;

    @Column(name = "room_name", nullable = false, length = 120)
    private String roomName;

    @Column(nullable = false, length = 500)
    private String description;

    @Column(name = "max_adults", nullable = false)
    private int maxAdults;

    @Column(name = "max_children", nullable = false)
    private int maxChildren;

    @Column(name = "bed_configuration", nullable = false, length = 100)
    private String bedConfiguration;

    @Column(name = "meal_plan", nullable = false, length = 100)
    private String mealPlan;

    @Column(name = "breakfast_included", nullable = false)
    private boolean breakfastIncluded;

    @Column(name = "price_per_night", nullable = false, precision = 10, scale = 2)
    private BigDecimal pricePerNight;

    @Column(name = "total_inventory", nullable = false)
    private int totalInventory;

    @Column(name = "image_url", length = 500)
    private String imageUrl;

    @Column(name = "room_category", nullable = false, length = 50)
    @Builder.Default
    private String roomCategory = "STANDARD";

    @Column(name = "room_size_sqft", nullable = false)
    @Builder.Default
    private int roomSizeSqft = 280;

    @Column(name = "room_view", nullable = false, length = 60)
    @Builder.Default
    private String roomView = "City View";

    @OneToMany(mappedBy = "roomType", cascade = CascadeType.ALL, orphanRemoval = true)
    @org.hibernate.annotations.BatchSize(size = 25)
    @OrderBy("displayOrder ASC")
    @Builder.Default
    private List<HotelRoomImage> roomImages = new ArrayList<>();

    @OneToMany(mappedBy = "roomType", cascade = CascadeType.ALL, orphanRemoval = true)
    @org.hibernate.annotations.BatchSize(size = 25)
    @Builder.Default
    private List<HotelRoomAmenity> roomAmenities = new ArrayList<>();

    @Column(nullable = false)
    @Builder.Default
    private boolean active = true;
}
