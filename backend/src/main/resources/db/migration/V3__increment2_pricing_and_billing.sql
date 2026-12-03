ALTER TABLE flights
    ADD COLUMN search_count INT NOT NULL DEFAULT 0;

CREATE TABLE IF NOT EXISTS pricing_rules (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    rule_key VARCHAR(40) NOT NULL UNIQUE,
    holiday_multiplier DECIMAL(5, 2) NOT NULL DEFAULT 1.20,
    peak_demand_multiplier DECIMAL(5, 2) NOT NULL DEFAULT 1.10,
    low_seat_multiplier DECIMAL(5, 2) NOT NULL DEFAULT 1.05,
    low_seat_threshold INT NOT NULL DEFAULT 10,
    min_multiplier DECIMAL(5, 2) NOT NULL DEFAULT 0.85,
    max_multiplier DECIMAL(5, 2) NOT NULL DEFAULT 1.60,
    force_holiday_mode BIT(1) NOT NULL DEFAULT b'0',
    force_high_demand_mode BIT(1) NOT NULL DEFAULT b'0',
    passenger_service_fee DECIMAL(10, 2) NOT NULL DEFAULT 300.00,
    convenience_fee DECIMAL(10, 2) NOT NULL DEFAULT 149.00,
    gst_rate_percent DECIMAL(5, 2) NOT NULL DEFAULT 5.00,
    updated_at DATETIME NOT NULL
);

CREATE TABLE IF NOT EXISTS holiday_calendar (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    holiday_name VARCHAR(120) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    multiplier DECIMAL(5, 2) NOT NULL DEFAULT 1.20,
    active BIT(1) NOT NULL DEFAULT b'1'
);

CREATE TABLE IF NOT EXISTS flight_price_history (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    flight_id BIGINT NOT NULL,
    cabin_class VARCHAR(32) NOT NULL DEFAULT 'ECONOMY',
    base_fare DECIMAL(10, 2) NOT NULL,
    calculated_fare DECIMAL(10, 2) NOT NULL,
    demand_multiplier DECIMAL(5, 2) NOT NULL,
    seasonal_multiplier DECIMAL(5, 2) NOT NULL,
    availability_multiplier DECIMAL(5, 2) NOT NULL,
    reason VARCHAR(255) NOT NULL,
    recorded_at DATETIME NOT NULL,
    CONSTRAINT fk_price_history_flight FOREIGN KEY (flight_id) REFERENCES flights(id) ON DELETE CASCADE,
    INDEX idx_price_history_flight_time (flight_id, recorded_at)
);

CREATE TABLE IF NOT EXISTS price_freezes (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    lock_code VARCHAR(64) NOT NULL UNIQUE,
    flight_id BIGINT NOT NULL,
    user_id BIGINT NULL,
    guest_session_id VARCHAR(100) NULL,
    cabin_class VARCHAR(32) NOT NULL,
    locked_unit_fare DECIMAL(10, 2) NOT NULL,
    original_unit_fare DECIMAL(10, 2) NOT NULL,
    created_at DATETIME NOT NULL,
    expires_at DATETIME NOT NULL,
    active BIT(1) NOT NULL DEFAULT b'1',
    CONSTRAINT fk_freeze_flight FOREIGN KEY (flight_id) REFERENCES flights(id) ON DELETE CASCADE,
    CONSTRAINT fk_freeze_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_freeze_flight_user (flight_id, user_id),
    INDEX idx_freeze_flight_guest (flight_id, guest_session_id)
);

CREATE TABLE IF NOT EXISTS coupons (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(40) NOT NULL UNIQUE,
    description VARCHAR(200) NOT NULL,
    discount_type VARCHAR(20) NOT NULL,
    discount_value DECIMAL(10, 2) NOT NULL,
    min_order_amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    max_discount DECIMAL(10, 2) NULL,
    active BIT(1) NOT NULL DEFAULT b'1'
);

CREATE TABLE IF NOT EXISTS flight_bookings (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    booking_reference VARCHAR(40) NOT NULL UNIQUE,
    invoice_number VARCHAR(40) NOT NULL UNIQUE,
    flight_id BIGINT NOT NULL,
    user_id BIGINT NULL,
    guest_session_id VARCHAR(100) NULL,
    cabin_class VARCHAR(32) NOT NULL,
    passenger_count INT NOT NULL,
    price_freeze_id BIGINT NULL,
    coupon_code VARCHAR(40) NULL,
    base_fare_total DECIMAL(10, 2) NOT NULL,
    dynamic_adjustment_total DECIMAL(10, 2) NOT NULL,
    subtotal DECIMAL(10, 2) NOT NULL,
    discount_amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    passenger_service_fee DECIMAL(10, 2) NOT NULL,
    convenience_fee DECIMAL(10, 2) NOT NULL,
    gst_amount DECIMAL(10, 2) NOT NULL,
    total_payable DECIMAL(10, 2) NOT NULL,
    contact_email VARCHAR(160) NOT NULL,
    contact_phone VARCHAR(30) NOT NULL,
    booking_status VARCHAR(32) NOT NULL,
    created_at DATETIME NOT NULL,
    CONSTRAINT fk_booking_flight FOREIGN KEY (flight_id) REFERENCES flights(id),
    CONSTRAINT fk_booking_user FOREIGN KEY (user_id) REFERENCES users(id),
    CONSTRAINT fk_booking_freeze FOREIGN KEY (price_freeze_id) REFERENCES price_freezes(id)
);

CREATE TABLE IF NOT EXISTS booking_passengers (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    booking_id BIGINT NOT NULL,
    full_name VARCHAR(120) NOT NULL,
    age INT NOT NULL,
    gender VARCHAR(20) NOT NULL,
    CONSTRAINT fk_passenger_booking FOREIGN KEY (booking_id) REFERENCES flight_bookings(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS booking_payments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    booking_id BIGINT NOT NULL,
    payment_method VARCHAR(32) NOT NULL,
    payment_reference VARCHAR(64) NOT NULL UNIQUE,
    amount DECIMAL(10, 2) NOT NULL,
    payment_status VARCHAR(32) NOT NULL,
    paid_at DATETIME NOT NULL,
    CONSTRAINT fk_payment_booking FOREIGN KEY (booking_id) REFERENCES flight_bookings(id) ON DELETE CASCADE
);
