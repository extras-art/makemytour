-- Flyway V8: Hotel Room Selection, Preview Images, Room Amenities, and User Room Preferences

ALTER TABLE hotel_room_types
    ADD COLUMN room_category VARCHAR(50) NOT NULL DEFAULT 'STANDARD',
    ADD COLUMN room_size_sqft INT NOT NULL DEFAULT 280,
    ADD COLUMN room_view VARCHAR(60) NOT NULL DEFAULT 'City View';

CREATE TABLE IF NOT EXISTS hotel_room_images (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    room_type_id BIGINT NOT NULL,
    image_url VARCHAR(500) NOT NULL,
    caption VARCHAR(120) NULL,
    display_order INT NOT NULL DEFAULT 0,
    CONSTRAINT fk_hotel_room_images_room FOREIGN KEY (room_type_id) REFERENCES hotel_room_types(id) ON DELETE CASCADE,
    INDEX idx_hotel_room_images_room (room_type_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS hotel_room_amenities (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    room_type_id BIGINT NOT NULL,
    amenity_name VARCHAR(80) NOT NULL,
    CONSTRAINT fk_hotel_room_amenities_room FOREIGN KEY (room_type_id) REFERENCES hotel_room_types(id) ON DELETE CASCADE,
    INDEX idx_hotel_room_amenities_room (room_type_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS user_room_preferences (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    preferred_category VARCHAR(50) NOT NULL DEFAULT 'NONE',
    preferred_bed_config VARCHAR(50) NOT NULL DEFAULT 'NONE',
    preferred_view VARCHAR(50) NOT NULL DEFAULT 'NONE',
    preferred_amenities VARCHAR(300) NULL,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_user_room_pref_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

ALTER TABLE hotel_bookings
    ADD COLUMN room_category VARCHAR(50) NULL,
    ADD COLUMN upgraded_from_room_name VARCHAR(120) NULL,
    ADD COLUMN preference_snapshot VARCHAR(300) NULL;
