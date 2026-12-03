-- Flyway V5: Hotel Inventory, Search, Reservation, Billing & Coupons

CREATE TABLE IF NOT EXISTS hotels (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(160) NOT NULL,
    description TEXT NOT NULL,
    destination_city VARCHAR(100) NOT NULL,
    locality VARCHAR(140) NOT NULL,
    address VARCHAR(300) NOT NULL,
    nearby_landmark VARCHAR(200) NULL,
    property_type VARCHAR(60) NOT NULL,
    star_rating INT NOT NULL DEFAULT 3,
    guest_rating DECIMAL(3,1) NOT NULL DEFAULT 4.0,
    review_count INT NOT NULL DEFAULT 0,
    primary_image_url VARCHAR(500) NOT NULL,
    check_in_time VARCHAR(20) NOT NULL DEFAULT '14:00',
    check_out_time VARCHAR(20) NOT NULL DEFAULT '11:00',
    cancellation_policy VARCHAR(500) NOT NULL,
    free_cancellation TINYINT(1) NOT NULL DEFAULT 1,
    offer_text VARCHAR(240) NULL,
    offer_discount_percent DECIMAL(5,2) NOT NULL DEFAULT 0.00,
    active TINYINT(1) NOT NULL DEFAULT 1,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_hotels_city_active (destination_city, active),
    INDEX idx_hotels_type (property_type)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS hotel_images (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    hotel_id BIGINT NOT NULL,
    image_url VARCHAR(500) NOT NULL,
    display_order INT NOT NULL DEFAULT 0,
    primary_image TINYINT(1) NOT NULL DEFAULT 0,
    CONSTRAINT fk_hotel_images_hotel FOREIGN KEY (hotel_id) REFERENCES hotels(id) ON DELETE CASCADE,
    INDEX idx_hotel_images_hotel (hotel_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS hotel_amenities (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    hotel_id BIGINT NOT NULL,
    amenity_name VARCHAR(80) NOT NULL,
    CONSTRAINT fk_hotel_amenities_hotel FOREIGN KEY (hotel_id) REFERENCES hotels(id) ON DELETE CASCADE,
    INDEX idx_hotel_amenities_hotel (hotel_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS hotel_room_types (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    hotel_id BIGINT NOT NULL,
    room_name VARCHAR(120) NOT NULL,
    description VARCHAR(500) NOT NULL,
    max_adults INT NOT NULL DEFAULT 2,
    max_children INT NOT NULL DEFAULT 1,
    bed_configuration VARCHAR(100) NOT NULL,
    meal_plan VARCHAR(100) NOT NULL,
    breakfast_included TINYINT(1) NOT NULL DEFAULT 0,
    price_per_night DECIMAL(10,2) NOT NULL,
    total_inventory INT NOT NULL DEFAULT 5,
    image_url VARCHAR(500) NULL,
    active TINYINT(1) NOT NULL DEFAULT 1,
    CONSTRAINT fk_hotel_room_types_hotel FOREIGN KEY (hotel_id) REFERENCES hotels(id) ON DELETE CASCADE,
    INDEX idx_hotel_rooms_hotel (hotel_id, active)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS hotel_room_availability (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    room_type_id BIGINT NOT NULL,
    availability_date DATE NOT NULL,
    available_rooms INT NOT NULL,
    price_override DECIMAL(10,2) NULL,
    CONSTRAINT fk_hotel_avail_room FOREIGN KEY (room_type_id) REFERENCES hotel_room_types(id) ON DELETE CASCADE,
    CONSTRAINT uq_hotel_room_date UNIQUE (room_type_id, availability_date),
    INDEX idx_hotel_avail_date (availability_date)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS hotel_bookings (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    booking_reference VARCHAR(40) NOT NULL UNIQUE,
    invoice_number VARCHAR(40) NOT NULL UNIQUE,
    user_id BIGINT NULL,
    guest_session_id VARCHAR(100) NULL,
    hotel_id BIGINT NOT NULL,
    room_type_id BIGINT NOT NULL,
    check_in DATE NOT NULL,
    check_out DATE NOT NULL,
    nights INT NOT NULL,
    room_count INT NOT NULL,
    adult_count INT NOT NULL,
    child_count INT NOT NULL DEFAULT 0,
    price_per_night DECIMAL(10,2) NOT NULL,
    base_amount DECIMAL(10,2) NOT NULL,
    property_discount_amount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    coupon_code VARCHAR(40) NULL,
    coupon_discount_amount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    discount_amount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    service_fee DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    tax_amount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    total_amount DECIMAL(10,2) NOT NULL,
    contact_name VARCHAR(120) NOT NULL,
    contact_email VARCHAR(160) NOT NULL,
    contact_phone VARCHAR(30) NOT NULL,
    special_requests VARCHAR(500) NULL,
    cancellation_policy_snapshot VARCHAR(500) NOT NULL,
    booking_status VARCHAR(32) NOT NULL,
    payment_status VARCHAR(32) NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_hotel_bookings_user FOREIGN KEY (user_id) REFERENCES users(id),
    CONSTRAINT fk_hotel_bookings_hotel FOREIGN KEY (hotel_id) REFERENCES hotels(id),
    CONSTRAINT fk_hotel_bookings_room FOREIGN KEY (room_type_id) REFERENCES hotel_room_types(id),
    INDEX idx_hotel_bookings_user (user_id, created_at)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS hotel_booking_guests (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    booking_id BIGINT NOT NULL,
    guest_name VARCHAR(120) NOT NULL,
    email VARCHAR(160) NULL,
    phone VARCHAR(30) NULL,
    guest_type VARCHAR(24) NOT NULL DEFAULT 'ADULT',
    room_number INT NOT NULL DEFAULT 1,
    CONSTRAINT fk_hotel_guests_booking FOREIGN KEY (booking_id) REFERENCES hotel_bookings(id) ON DELETE CASCADE,
    INDEX idx_hotel_guests_booking (booking_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS hotel_payments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    booking_id BIGINT NOT NULL,
    payment_reference VARCHAR(60) NOT NULL UNIQUE,
    payment_method VARCHAR(32) NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    status VARCHAR(32) NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_hotel_payments_booking FOREIGN KEY (booking_id) REFERENCES hotel_bookings(id) ON DELETE CASCADE,
    INDEX idx_hotel_payments_booking (booking_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS hotel_coupons (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(40) NOT NULL UNIQUE,
    description VARCHAR(240) NOT NULL,
    discount_type VARCHAR(24) NOT NULL,
    discount_value DECIMAL(10,2) NOT NULL,
    maximum_discount DECIMAL(10,2) NULL,
    minimum_booking_amount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    valid_from DATE NOT NULL,
    valid_until DATE NOT NULL,
    usage_limit INT NOT NULL DEFAULT 500,
    used_count INT NOT NULL DEFAULT 0,
    active TINYINT(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB;
