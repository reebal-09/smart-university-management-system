package com.university.universitymanagement.controller;

import com.university.universitymanagement.dto.DashboardStatsDTO;
import com.university.universitymanagement.entity.Role;
import com.university.universitymanagement.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.security.Principal;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/stats")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY', 'STUDENT')")
    public ResponseEntity<DashboardStatsDTO> getStats(Principal principal, Authentication authentication) {
        Role role = extractRole(authentication);
        return ResponseEntity.ok(dashboardService.getStats(principal.getName(), role));
    }

    private Role extractRole(Authentication authentication) {
        return authentication.getAuthorities().stream()
                .map(a -> a.getAuthority().replace("ROLE_", ""))
                .findFirst()
                .map(Role::valueOf)
                .orElseThrow(() -> new RuntimeException("Role not found"));
    }
}
