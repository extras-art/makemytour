package com.makemytour.hotel.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "hotels")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Hotel {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 160)
    private String name;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String description;

    @Column(name = "destination_city", nullable = false, length = 100)
    private String destinationCity;

    @Column(nullable = false, length = 140)
    private String locality;

    @Column(nullable = false, length = 300)
    private String address;

    @Column(name = "nearby_landmark", length = 200)
    private String nearbyLandmark;

    @Column(name = "property_type", nullable = false, length = 60)
    private String propertyType;

    @Column(name = "star_rating", nullable = false)
    private int starRating;

    @Column(name = "guest_rating", nullable = false, precision = 3, scale = 1)
    private BigDecimal guestRating;

    @Column(name = "review_count", nullable = false)
    private int reviewCount;

    @Column(name = "primary_image_url", nullable = false, length = 500)
    private String primaryImageUrl;

    @Column(name = "check_in_time", nullable = false, length = 20)
    @Builder.Default
    private String checkInTime = "14:00";

    @Column(name = "check_out_time", nullable = false, length = 20)
    @Builder.Default
    private String checkOutTime = "11:00";

    @Column(name = "cancellation_policy", nullable = false, length = 500)
    private String cancellationPolicy;

    @Column(name = "free_cancellation", nullable = false)
    @Builder.Default
    private boolean freeCancellation = true;

    @Column(name = "offer_text", length = 240)
    private String offerText;

    @Column(name = "offer_discount_percent", nullable = false, precision = 5, scale = 2)
    @Builder.Default
    private BigDecimal offerDiscountPercent = BigDecimal.ZERO;

    @Column(nullable = false)
    @Builder.Default
    private boolean active = true;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @OneToMany(mappedBy = "hotel", cascade = CascadeType.ALL, orphanRemoval = true)
    @org.hibernate.annotations.BatchSize(size = 20)
    @OrderBy("displayOrder ASC")
    @Builder.Default
    private List<HotelImage> images = new ArrayList<>();

    @OneToMany(mappedBy = "hotel", cascade = CascadeType.ALL, orphanRemoval = true)
    @org.hibernate.annotations.BatchSize(size = 20)
    @Builder.Default
    private List<HotelAmenity> amenities = new ArrayList<>();

    @OneToMany(mappedBy = "hotel", cascade = CascadeType.ALL, orphanRemoval = true)
    @org.hibernate.annotations.BatchSize(size = 20)
    @Builder.Default
    private List<HotelRoomType> roomTypes = new ArrayList<>();

    @PrePersist
    void prePersist() {
        LocalDateTime now = LocalDateTime.now();
        if (createdAt == null) createdAt = now;
        if (updatedAt == null) updatedAt = now;
    }

    @PreUpdate
    void preUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
