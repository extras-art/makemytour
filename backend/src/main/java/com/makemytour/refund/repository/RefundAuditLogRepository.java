package com.makemytour.refund.repository;

import com.makemytour.refund.entity.RefundAuditLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RefundAuditLogRepository extends JpaRepository<RefundAuditLog, Long> {
    List<RefundAuditLog> findByRefundIdOrderByCreatedAtAsc(Long refundId);
}
