package com.makemytour.hotel.service;

import com.makemytour.common.BadRequestException;
import com.makemytour.hotel.dto.HotelDtos.HotelCouponDto;
import com.makemytour.hotel.entity.HotelCoupon;
import com.makemytour.hotel.repository.HotelCouponRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class HotelCouponService {

    private final HotelCouponRepository couponRepository;

    public List<HotelCouponDto> listActiveCoupons() {
        LocalDate today = LocalDate.now();
        return couponRepository.findByActiveTrueOrderByCodeAsc().stream()
            .filter(c -> !today.isBefore(c.getValidFrom()) && !today.isAfter(c.getValidUntil()))
            .filter(c -> c.getUsedCount() < c.getUsageLimit())
            .map(c -> HotelCouponDto.builder()
                .code(c.getCode())
                .description(c.getDescription())
                .discountType(c.getDiscountType())
                .discountValue(c.getDiscountValue())
                .maximumDiscount(c.getMaximumDiscount())
                .minimumBookingAmount(c.getMinimumBookingAmount())
                .validFrom(c.getValidFrom())
                .validUntil(c.getValidUntil())
                .active(c.isActive())
                .build())
            .toList();
    }

    public CouponEvalResult evaluateCoupon(String rawCode, BigDecimal subtotal) {
        if (rawCode == null || rawCode.isBlank()) {
            return new CouponEvalResult(null, BigDecimal.ZERO, null);
        }
        String code = rawCode.trim().toUpperCase();
        HotelCoupon coupon = couponRepository.findByCodeIgnoreCase(code)
            .orElseThrow(() -> new BadRequestException("Invalid hotel coupon code: " + code));

        LocalDate today = LocalDate.now();
        if (!coupon.isActive()) {
            throw new BadRequestException("Coupon " + code + " is inactive.");
        }
        if (today.isBefore(coupon.getValidFrom()) || today.isAfter(coupon.getValidUntil())) {
            throw new BadRequestException("Coupon " + code + " has expired or is not yet valid.");
        }
        if (coupon.getUsedCount() >= coupon.getUsageLimit()) {
            throw new BadRequestException("Coupon " + code + " usage limit has been reached.");
        }
        if (subtotal.compareTo(coupon.getMinimumBookingAmount()) < 0) {
            throw new BadRequestException(
                "Minimum booking amount of ₹" + coupon.getMinimumBookingAmount() + " required for coupon " + code
            );
        }

        BigDecimal discount;
        if ("PERCENT".equalsIgnoreCase(coupon.getDiscountType())) {
            discount = subtotal.multiply(coupon.getDiscountValue())
                .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
            if (coupon.getMaximumDiscount() != null && discount.compareTo(coupon.getMaximumDiscount()) > 0) {
                discount = coupon.getMaximumDiscount();
            }
        } else {
            discount = coupon.getDiscountValue();
        }
        discount = discount.min(subtotal).setScale(2, RoundingMode.HALF_UP);
        return new CouponEvalResult(coupon, discount, "Coupon " + code + " applied!");
    }

    public record CouponEvalResult(HotelCoupon coupon, BigDecimal discountAmount, String message) {}
}
