CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    email VARCHAR(160) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(32) NOT NULL DEFAULT 'ROLE_USER',
    created_at DATETIME NOT NULL
);

CREATE TABLE IF NOT EXISTS flights (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    flight_number VARCHAR(20) NOT NULL UNIQUE,
    airline VARCHAR(100) NOT NULL,
    origin_city VARCHAR(100) NOT NULL,
    origin_code VARCHAR(10) NOT NULL,
    destination_city VARCHAR(100) NOT NULL,
    destination_code VARCHAR(10) NOT NULL,
    scheduled_departure DATETIME NOT NULL,
    revised_departure DATETIME NULL,
    scheduled_arrival DATETIME NOT NULL,
    estimated_arrival DATETIME NULL,
    actual_arrival DATETIME NULL,
    current_status VARCHAR(32) NOT NULL,
    status_display VARCHAR(120) NOT NULL,
    delay_minutes INT NOT NULL DEFAULT 0,
    delay_reason VARCHAR(255) NULL,
    cancellation_reason VARCHAR(255) NULL,
    terminal VARCHAR(20) NULL,
    gate VARCHAR(20) NULL,
    baggage_belt VARCHAR(30) NULL,
    progress_percentage INT NOT NULL DEFAULT 0,
    event_version BIGINT NOT NULL DEFAULT 1,
    last_updated_at DATETIME NOT NULL
);

CREATE TABLE IF NOT EXISTS flight_status_history (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    flight_id BIGINT NOT NULL,
    status VARCHAR(32) NOT NULL,
    status_display VARCHAR(120) NOT NULL,
    delay_minutes INT NOT NULL DEFAULT 0,
    reason VARCHAR(255) NULL,
    estimated_arrival DATETIME NULL,
    recorded_at DATETIME NOT NULL,
    CONSTRAINT fk_history_flight FOREIGN KEY (flight_id) REFERENCES flights(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS tracked_flights (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    flight_id BIGINT NOT NULL,
    created_at DATETIME NOT NULL,
    CONSTRAINT fk_tracked_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_tracked_flight FOREIGN KEY (flight_id) REFERENCES flights(id) ON DELETE CASCADE,
    CONSTRAINT uk_tracked_user_flight UNIQUE (user_id, flight_id)
);

CREATE TABLE IF NOT EXISTS flight_notifications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    flight_id BIGINT NOT NULL,
    flight_number VARCHAR(20) NOT NULL,
    title VARCHAR(160) NOT NULL,
    message VARCHAR(500) NOT NULL,
    status VARCHAR(32) NOT NULL,
    event_key VARCHAR(100) NOT NULL,
    is_read BIT(1) NOT NULL DEFAULT b'0',
    created_at DATETIME NOT NULL,
    CONSTRAINT fk_notif_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_notif_flight FOREIGN KEY (flight_id) REFERENCES flights(id) ON DELETE CASCADE,
    CONSTRAINT uk_notification_user_event UNIQUE (user_id, event_key)
);
