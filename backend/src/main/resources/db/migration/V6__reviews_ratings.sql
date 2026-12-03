-- Flyway V6: Reviews & Ratings for Flights and Hotels

CREATE TABLE IF NOT EXISTS reviews (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    target_type VARCHAR(16) NOT NULL, -- FLIGHT or HOTEL
    flight_id BIGINT NULL,
    hotel_id BIGINT NULL,
    user_id BIGINT NULL,
    author_name VARCHAR(120) NOT NULL,
    flight_booking_id BIGINT NULL UNIQUE,
    hotel_booking_id BIGINT NULL UNIQUE,
    rating INT NOT NULL,
    title VARCHAR(120) NULL,
    comment TEXT NOT NULL,
    verified_booking TINYINT(1) NOT NULL DEFAULT 0,
    seeded_demo TINYINT(1) NOT NULL DEFAULT 0,
    helpful_count INT NOT NULL DEFAULT 0,
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE', -- ACTIVE, HIDDEN, REMOVED
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_reviews_flight FOREIGN KEY (flight_id) REFERENCES flights(id) ON DELETE CASCADE,
    CONSTRAINT fk_reviews_hotel FOREIGN KEY (hotel_id) REFERENCES hotels(id) ON DELETE CASCADE,
    CONSTRAINT fk_reviews_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT fk_reviews_flight_booking FOREIGN KEY (flight_booking_id) REFERENCES flight_bookings(id) ON DELETE SET NULL,
    CONSTRAINT fk_reviews_hotel_booking FOREIGN KEY (hotel_booking_id) REFERENCES hotel_bookings(id) ON DELETE SET NULL,
    INDEX idx_reviews_flight_status (flight_id, status, created_at),
    INDEX idx_reviews_hotel_status (hotel_id, status, created_at),
    INDEX idx_reviews_status (status, created_at)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS review_replies (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    review_id BIGINT NOT NULL,
    user_id BIGINT NULL,
    author_name VARCHAR(120) NOT NULL,
    reply_text VARCHAR(500) NOT NULL,
    seeded_demo TINYINT(1) NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_review_replies_review FOREIGN KEY (review_id) REFERENCES reviews(id) ON DELETE CASCADE,
    CONSTRAINT fk_review_replies_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_review_replies_review (review_id, created_at)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS review_helpful_votes (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    review_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_review_helpful_review FOREIGN KEY (review_id) REFERENCES reviews(id) ON DELETE CASCADE,
    CONSTRAINT fk_review_helpful_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT uq_review_helpful_vote UNIQUE (review_id, user_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS review_reports (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    review_id BIGINT NOT NULL,
    reporter_user_id BIGINT NOT NULL,
    reason VARCHAR(40) NOT NULL,
    comments VARCHAR(500) NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_review_reports_review FOREIGN KEY (review_id) REFERENCES reviews(id) ON DELETE CASCADE,
    CONSTRAINT fk_review_reports_user FOREIGN KEY (reporter_user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT uq_review_report_user UNIQUE (review_id, reporter_user_id),
    INDEX idx_review_reports_review (review_id)
) ENGINE=InnoDB;
