-- Flyway V7: Flight Seat Selection, Aircraft Layouts & Saved Preferences

CREATE TABLE IF NOT EXISTS aircraft_layouts (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    layout_code VARCHAR(60) NOT NULL UNIQUE,
    aircraft_name VARCHAR(120) NOT NULL,
    cabin_config VARCHAR(80) NOT NULL,
    total_rows INT NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS flight_seats (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    flight_id BIGINT NOT NULL,
    layout_id BIGINT NOT NULL,
    seat_number VARCHAR(10) NOT NULL,
    seat_row INT NOT NULL,
    seat_letter VARCHAR(4) NOT NULL,
    cabin_class VARCHAR(32) NOT NULL,
    seat_category VARCHAR(40) NOT NULL,
    position_type VARCHAR(16) NOT NULL, -- WINDOW, MIDDLE, AISLE
    price DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    exit_row TINYINT(1) NOT NULL DEFAULT 0,
    non_reclining TINYINT(1) NOT NULL DEFAULT 0,
    status VARCHAR(20) NOT NULL DEFAULT 'AVAILABLE', -- AVAILABLE, OCCUPIED, BLOCKED
    held_by_session VARCHAR(100) NULL,
    hold_expires_at DATETIME NULL,
    CONSTRAINT fk_flight_seats_flight FOREIGN KEY (flight_id) REFERENCES flights(id) ON DELETE CASCADE,
    CONSTRAINT fk_flight_seats_layout FOREIGN KEY (layout_id) REFERENCES aircraft_layouts(id),
    CONSTRAINT uq_flight_seat_number UNIQUE (flight_id, seat_number),
    INDEX idx_flight_seats_flight_status (flight_id, status),
    INDEX idx_flight_seats_flight_row (flight_id, seat_row)
) ENGINE=InnoDB;

ALTER TABLE booking_passengers
    ADD COLUMN seat_id BIGINT NULL,
    ADD COLUMN seat_number VARCHAR(10) NULL,
    ADD COLUMN seat_category VARCHAR(40) NULL,
    ADD COLUMN seat_charge DECIMAL(10,2) NOT NULL DEFAULT 0.00;

ALTER TABLE flight_bookings
    ADD COLUMN seat_charges_total DECIMAL(10,2) NOT NULL DEFAULT 0.00;

CREATE TABLE IF NOT EXISTS user_seat_preferences (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    preferred_position VARCHAR(32) NOT NULL DEFAULT 'NONE',
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_seat_pref_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;
