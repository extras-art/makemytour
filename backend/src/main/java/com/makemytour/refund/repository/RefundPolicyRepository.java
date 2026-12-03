package com.makemytour.refund.repository;

import com.makemytour.refund.entity.RefundPolicy;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface RefundPolicyRepository extends JpaRepository<RefundPolicy, Long> {
    Optional<RefundPolicy> findFirstByEnabledTrueOrderByVersionDesc();
    List<RefundPolicy> findAllByOrderByVersionDesc();
}
