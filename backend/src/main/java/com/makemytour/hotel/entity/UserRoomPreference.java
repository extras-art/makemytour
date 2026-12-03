package com.makemytour.hotel.entity;

import com.makemytour.user.User;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "user_room_preferences")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserRoomPreference {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(name = "preferred_category", nullable = false, length = 50)
    @Builder.Default
    private String preferredCategory = "NONE";

    @Column(name = "preferred_bed_config", nullable = false, length = 50)
    @Builder.Default
    private String preferredBedConfig = "NONE";

    @Column(name = "preferred_view", nullable = false, length = 50)
    @Builder.Default
    private String preferredView = "NONE";

    @Column(name = "preferred_amenities", length = 300)
    private String preferredAmenities;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    @PreUpdate
    void touch() {
        updatedAt = LocalDateTime.now();
    }
}
