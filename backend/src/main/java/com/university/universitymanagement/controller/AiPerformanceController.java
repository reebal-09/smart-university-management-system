package com.university.universitymanagement.controller;

import com.university.universitymanagement.dto.AiPerformanceSummaryDTO;
import com.university.universitymanagement.entity.Role;
import com.university.universitymanagement.service.AiPerformanceService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.security.Principal;

@RestController
@RequestMapping("/api/ai/performance")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class AiPerformanceController {

    private final AiPerformanceService aiPerformanceService;

    @GetMapping("/reports")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY', 'STUDENT')")
    public ResponseEntity<AiPerformanceSummaryDTO> getReports(Principal principal, Authentication authentication) {
        Role role = extractRole(authentication);
        return ResponseEntity.ok(aiPerformanceService.getPerformanceSummary(principal.getName(), role));
    }

    @GetMapping("/high-risk")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY')")
    public ResponseEntity<AiPerformanceSummaryDTO> getHighRiskReports(Principal principal, Authentication authentication) {
        Role role = extractRole(authentication);
        return ResponseEntity.ok(aiPerformanceService.getHighRiskSummary(principal.getName(), role));
    }

    @GetMapping("/me")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<AiPerformanceSummaryDTO> getMyReport(Principal principal, Authentication authentication) {
        Role role = extractRole(authentication);
        return ResponseEntity.ok(aiPerformanceService.getPerformanceSummary(principal.getName(), role));
    }

    @GetMapping("/student/{studentId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY', 'STUDENT')")
    public ResponseEntity<AiPerformanceSummaryDTO> getStudentReport(
            @PathVariable Long studentId,
            Principal principal,
            Authentication authentication
    ) {
        Role role = extractRole(authentication);
        return ResponseEntity.ok(aiPerformanceService.getStudentSummary(studentId, principal.getName(), role));
    }

    private Role extractRole(Authentication authentication) {
        return authentication.getAuthorities().stream()
                .map(authority -> authority.getAuthority().replace("ROLE_", ""))
                .findFirst()
                .map(Role::valueOf)
                .orElseThrow(() -> new RuntimeException("Role not found"));
    }
}
