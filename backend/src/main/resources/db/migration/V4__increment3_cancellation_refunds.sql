ALTER TABLE booking_passengers
    ADD COLUMN allocated_fare DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    ADD COLUMN passenger_status VARCHAR(24) NOT NULL DEFAULT 'ACTIVE';

CREATE TABLE IF NOT EXISTS refund_policies (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    policy_name VARCHAR(120) NOT NULL,
    version INT NOT NULL UNIQUE,
    enabled BIT(1) NOT NULL DEFAULT b'1',
    effective_date DATE NOT NULL,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL
);

CREATE TABLE IF NOT EXISTS refund_policy_tiers (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    policy_id BIGINT NOT NULL,
    min_booking_age_hours INT NOT NULL,
    max_booking_age_hours INT NULL,
    refund_percentage DECIMAL(5, 2) NOT NULL,
    fixed_deduction DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    CONSTRAINT fk_tier_policy FOREIGN KEY (policy_id) REFERENCES refund_policies(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS cancellation_requests (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    cancellation_reference VARCHAR(40) NOT NULL UNIQUE,
    booking_id BIGINT NOT NULL,
    booking_reference VARCHAR(40) NOT NULL,
    requested_by_user_id BIGINT NOT NULL,
    cancellation_reason VARCHAR(120) NOT NULL,
    comments VARCHAR(500) NULL,
    cancellation_scope VARCHAR(20) NOT NULL,
    status VARCHAR(24) NOT NULL,
    requested_at DATETIME NOT NULL,
    policy_version INT NOT NULL,
    original_paid_amount DECIMAL(10, 2) NOT NULL,
    refund_percentage DECIMAL(5, 2) NOT NULL,
    calculated_refund_amount DECIMAL(10, 2) NOT NULL,
    cancellation_deduction DECIMAL(10, 2) NOT NULL,
    CONSTRAINT fk_cancel_booking FOREIGN KEY (booking_id) REFERENCES flight_bookings(id),
    CONSTRAINT fk_cancel_user FOREIGN KEY (requested_by_user_id) REFERENCES users(id),
    INDEX idx_cancel_booking (booking_id),
    INDEX idx_cancel_user (requested_by_user_id)
);

CREATE TABLE IF NOT EXISTS cancellation_passengers (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    cancellation_request_id BIGINT NOT NULL,
    booking_passenger_id BIGINT NOT NULL UNIQUE,
    allocated_fare DECIMAL(10, 2) NOT NULL,
    CONSTRAINT fk_cp_request FOREIGN KEY (cancellation_request_id) REFERENCES cancellation_requests(id) ON DELETE CASCADE,
    CONSTRAINT fk_cp_passenger FOREIGN KEY (booking_passenger_id) REFERENCES booking_passengers(id)
);

CREATE TABLE IF NOT EXISTS refunds (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    refund_reference VARCHAR(40) NOT NULL UNIQUE,
    booking_id BIGINT NOT NULL,
    cancellation_request_id BIGINT NOT NULL UNIQUE,
    user_id BIGINT NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    currency VARCHAR(10) NOT NULL DEFAULT 'INR',
    status VARCHAR(24) NOT NULL,
    payment_method VARCHAR(32) NOT NULL,
    original_payment_reference VARCHAR(64) NOT NULL,
    initiated_at DATETIME NOT NULL,
    processed_at DATETIME NULL,
    completed_at DATETIME NULL,
    expected_completion_at DATETIME NOT NULL,
    last_updated_at DATETIME NOT NULL,
    failure_reason VARCHAR(255) NULL,
    CONSTRAINT fk_refund_booking FOREIGN KEY (booking_id) REFERENCES flight_bookings(id),
    CONSTRAINT fk_refund_cancel FOREIGN KEY (cancellation_request_id) REFERENCES cancellation_requests(id),
    CONSTRAINT fk_refund_user FOREIGN KEY (user_id) REFERENCES users(id),
    INDEX idx_refund_user (user_id),
    INDEX idx_refund_status (status)
);

CREATE TABLE IF NOT EXISTS refund_audit_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    refund_id BIGINT NOT NULL,
    from_status VARCHAR(24) NULL,
    to_status VARCHAR(24) NOT NULL,
    actor_user_id BIGINT NOT NULL,
    action VARCHAR(60) NOT NULL,
    details VARCHAR(500) NULL,
    created_at DATETIME NOT NULL,
    CONSTRAINT fk_audit_refund FOREIGN KEY (refund_id) REFERENCES refunds(id) ON DELETE CASCADE,
    INDEX idx_audit_refund (refund_id)
);
