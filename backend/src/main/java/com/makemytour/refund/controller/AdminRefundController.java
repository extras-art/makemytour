package com.makemytour.refund.controller;

import com.makemytour.user.User;
import com.makemytour.user.AuthService;
import com.makemytour.refund.dto.RefundDtos.*;
import com.makemytour.refund.enums.RefundStatusEnum;
import com.makemytour.refund.service.CancellationRefundService;
import com.makemytour.refund.service.RefundPolicyService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class AdminRefundController {

    private final CancellationRefundService cancellationRefundService;
    private final RefundPolicyService refundPolicyService;
    private final AuthService authService;

    private User requireAdmin(Authentication auth) {
        if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getPrincipal())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }
        return authService.getUserEntityByEmail(auth.getName());
    }

    @GetMapping("/refunds")
    public ResponseEntity<Page<RefundDto>> searchRefunds(
            @RequestParam(required = false) RefundStatusEnum status,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate,
            @RequestParam(required = false) String query,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        return ResponseEntity.ok(
            cancellationRefundService.searchAdminRefunds(status, fromDate, toDate, query, page, size)
        );
    }

    @GetMapping("/refunds/summary")
    public ResponseEntity<AdminRefundSummaryDto> getRefundSummary() {
        return ResponseEntity.ok(cancellationRefundService.getAdminSummary());
    }

    @GetMapping("/refunds/{refundId}")
    public ResponseEntity<RefundDto> getRefundDetail(@PathVariable Long refundId) {
        return ResponseEntity.ok(cancellationRefundService.getAdminRefundDetail(refundId));
    }

    @GetMapping("/refunds/{refundId}/history")
    public ResponseEntity<List<RefundAuditLogDto>> getRefundHistory(@PathVariable Long refundId) {
        return ResponseEntity.ok(cancellationRefundService.getRefundAuditHistory(refundId));
    }

    @PostMapping("/refunds/{refundId}/process")
    public ResponseEntity<RefundDto> processRefund(
            @PathVariable Long refundId,
            @RequestBody(required = false) AdminProcessRefundRequest request,
            Authentication auth
    ) {
        User admin = requireAdmin(auth);
        return ResponseEntity.ok(
            cancellationRefundService.processRefund(refundId, admin, request != null ? request : new AdminProcessRefundRequest())
        );
    }

    @PostMapping("/refunds/{refundId}/retry")
    public ResponseEntity<RefundDto> retryRefund(
            @PathVariable Long refundId,
            @RequestBody(required = false) AdminProcessRefundRequest request,
            Authentication auth
    ) {
        User admin = requireAdmin(auth);
        return ResponseEntity.ok(
            cancellationRefundService.retryRefund(refundId, admin, request != null ? request : new AdminProcessRefundRequest())
        );
    }

    @GetMapping("/refund-policies")
    public ResponseEntity<List<RefundPolicyDto>> listPolicies() {
        return ResponseEntity.ok(refundPolicyService.listPolicies());
    }

    @PostMapping("/refund-policies")
    public ResponseEntity<RefundPolicyDto> createPolicy(@Valid @RequestBody CreateRefundPolicyRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(refundPolicyService.createPolicy(request));
    }

    @PutMapping("/refund-policies/{policyId}/activate")
    public ResponseEntity<RefundPolicyDto> activatePolicy(@PathVariable Long policyId) {
        return ResponseEntity.ok(refundPolicyService.activatePolicy(policyId));
    }
}
