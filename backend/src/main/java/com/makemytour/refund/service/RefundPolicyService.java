package com.makemytour.refund.service;

import com.makemytour.booking.entity.FlightBooking;
import com.makemytour.common.BadRequestException;
import com.makemytour.common.ResourceNotFoundException;
import com.makemytour.refund.dto.RefundDtos.*;
import com.makemytour.refund.entity.RefundPolicy;
import com.makemytour.refund.entity.RefundPolicyTier;
import com.makemytour.refund.repository.RefundPolicyRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;

@Service
public class RefundPolicyService {

    private final RefundPolicyRepository policyRepository;

    public RefundPolicyService(RefundPolicyRepository policyRepository) {
        this.policyRepository = policyRepository;
    }

    public RefundPolicy getActivePolicy() {
        return policyRepository.findFirstByEnabledTrueOrderByVersionDesc()
            .orElseThrow(() -> new BadRequestException("No active refund policy is configured."));
    }

    public PolicyCalculationResult calculateRefund(
        FlightBooking booking, BigDecimal eligiblePaidAmount, LocalDateTime evaluationTime
    ) {
        RefundPolicy policy = getActivePolicy();
        long secondsElapsed = Math.max(0, Duration.between(booking.getCreatedAt(), evaluationTime).getSeconds());

        RefundPolicyTier matchedTier = matchTier(policy.getTiers(), secondsElapsed);
        BigDecimal pct = matchedTier.getRefundPercentage();
        BigDecimal fixed = matchedTier.getFixedDeduction() != null ? matchedTier.getFixedDeduction() : BigDecimal.ZERO;

        BigDecimal rawRefund = eligiblePaidAmount
            .multiply(pct)
            .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP)
            .subtract(fixed);

        BigDecimal refundAmount = rawRefund
            .max(BigDecimal.ZERO)
            .min(eligiblePaidAmount)
            .setScale(2, RoundingMode.HALF_UP);

        BigDecimal deduction = eligiblePaidAmount.subtract(refundAmount).setScale(2, RoundingMode.HALF_UP);
        String explanation = buildExplanation(matchedTier, secondsElapsed, pct);

        return new PolicyCalculationResult(
            policy.getVersion(),
            policy.getPolicyName(),
            pct,
            refundAmount,
            deduction,
            explanation
        );
    }

    private RefundPolicyTier matchTier(List<RefundPolicyTier> tiers, long secondsElapsed) {
        List<RefundPolicyTier> sorted = tiers.stream()
            .sorted(Comparator.comparingInt(RefundPolicyTier::getMinBookingAgeHours))
            .toList();

        for (RefundPolicyTier t : sorted) {
            long minSec = t.getMinBookingAgeHours() * 3600L;
            Integer maxH = t.getMaxBookingAgeHours();
            if (t.getMinBookingAgeHours() == 0 && maxH != null) {
                if (secondsElapsed <= maxH * 3600L) return t;
            } else if (maxH != null) {
                if (secondsElapsed > minSec && secondsElapsed <= maxH * 3600L) return t;
            } else {
                if (secondsElapsed > minSec || (t.getMinBookingAgeHours() == 0 && secondsElapsed >= 0)) return t;
            }
        }
        return sorted.get(sorted.size() - 1);
    }

    private String buildExplanation(RefundPolicyTier tier, long secondsElapsed, BigDecimal pct) {
        long hours = secondsElapsed / 3600L;
        if (tier.getMaxBookingAgeHours() != null) {
            return String.format(
                "Booking age is %dh (within %dh window) — eligible for %s%% refund.",
                hours, tier.getMaxBookingAgeHours(), pct.stripTrailingZeros().toPlainString()
            );
        }
        return String.format(
            "Booking age is %dh (after %dh window) — eligible for %s%% refund.",
            hours, tier.getMinBookingAgeHours(), pct.stripTrailingZeros().toPlainString()
        );
    }

    public List<RefundPolicyDto> listPolicies() {
        return policyRepository.findAllByOrderByVersionDesc().stream()
            .map(this::toDto)
            .toList();
    }

    @Transactional
    public RefundPolicyDto createPolicy(CreateRefundPolicyRequest req) {
        validateTiers(req.getTiers());
        int nextVersion = policyRepository.findAllByOrderByVersionDesc().stream()
            .mapToInt(RefundPolicy::getVersion)
            .max()
            .orElse(0) + 1;

        if (req.isActivateImmediately()) {
            disableAllPolicies();
        }

        RefundPolicy policy = RefundPolicy.builder()
            .policyName(req.getPolicyName().trim())
            .version(nextVersion)
            .enabled(req.isActivateImmediately())
            .effectiveDate(LocalDate.now())
            .createdAt(LocalDateTime.now())
            .updatedAt(LocalDateTime.now())
            .build();

        for (CreateTierRequest t : req.getTiers()) {
            policy.getTiers().add(RefundPolicyTier.builder()
                .policy(policy)
                .minBookingAgeHours(t.getMinBookingAgeHours())
                .maxBookingAgeHours(t.getMaxBookingAgeHours())
                .refundPercentage(t.getRefundPercentage().setScale(2, RoundingMode.HALF_UP))
                .fixedDeduction(t.getFixedDeduction() != null ? t.getFixedDeduction().setScale(2, RoundingMode.HALF_UP) : BigDecimal.ZERO)
                .build());
        }

        return toDto(policyRepository.save(policy));
    }

    @Transactional
    public RefundPolicyDto activatePolicy(Long policyId) {
        RefundPolicy target = policyRepository.findById(policyId)
            .orElseThrow(() -> new ResourceNotFoundException("Refund policy not found: " + policyId));
        disableAllPolicies();
        target.setEnabled(true);
        target.setEffectiveDate(LocalDate.now());
        return toDto(policyRepository.save(target));
    }

    private void disableAllPolicies() {
        List<RefundPolicy> all = policyRepository.findAll();
        all.forEach(p -> p.setEnabled(false));
        policyRepository.saveAll(all);
    }

    private void validateTiers(List<CreateTierRequest> tiers) {
        List<CreateTierRequest> sorted = tiers.stream()
            .sorted(Comparator.comparingInt(CreateTierRequest::getMinBookingAgeHours))
            .toList();

        for (int i = 0; i < sorted.size(); i++) {
            CreateTierRequest cur = sorted.get(i);
            if (cur.getMaxBookingAgeHours() != null && cur.getMaxBookingAgeHours() <= cur.getMinBookingAgeHours()) {
                throw new BadRequestException("Tier max booking age must be greater than min booking age.");
            }
            if (i < sorted.size() - 1) {
                if (cur.getMaxBookingAgeHours() == null) {
                    throw new BadRequestException("Only the last tier can have an unbounded maximum booking age.");
                }
                CreateTierRequest next = sorted.get(i + 1);
                if (next.getMinBookingAgeHours() < cur.getMaxBookingAgeHours()) {
                    throw new BadRequestException("Policy tier booking-age ranges must not overlap.");
                }
            }
        }
    }

    private RefundPolicyDto toDto(RefundPolicy p) {
        return RefundPolicyDto.builder()
            .id(p.getId())
            .policyName(p.getPolicyName())
            .version(p.getVersion())
            .enabled(p.isEnabled())
            .effectiveDate(p.getEffectiveDate())
            .createdAt(p.getCreatedAt())
            .tiers(p.getTiers().stream()
                .map(t -> RefundPolicyTierDto.builder()
                    .id(t.getId())
                    .minBookingAgeHours(t.getMinBookingAgeHours())
                    .maxBookingAgeHours(t.getMaxBookingAgeHours())
                    .refundPercentage(t.getRefundPercentage())
                    .fixedDeduction(t.getFixedDeduction())
                    .build())
                .toList())
            .build();
    }

    public record PolicyCalculationResult(
        int policyVersion,
        String policyName,
        BigDecimal refundPercentage,
        BigDecimal refundAmount,
        BigDecimal cancellationDeduction,
        String explanation
    ) {}
}
