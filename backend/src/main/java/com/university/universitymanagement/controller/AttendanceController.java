package com.university.universitymanagement.controller;

import com.university.universitymanagement.dto.AttendanceDTO;
import com.university.universitymanagement.service.AttendanceService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/attendance")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class AttendanceController {

    private final AttendanceService attendanceService;

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY')")
    public ResponseEntity<AttendanceDTO> create(@Valid @RequestBody AttendanceDTO dto,
                                                Principal principal,
                                                Authentication authentication) {
        return ResponseEntity.ok(attendanceService.createForActor(
                dto,
                principal.getName(),
                isAdmin(authentication)
        ));
    }

    @GetMapping("/me")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<List<AttendanceDTO>> getMyAttendance(Principal principal) {
        return ResponseEntity.ok(attendanceService.getByCurrentStudentEmail(principal.getName()));
    }

    @GetMapping("/student/{studentId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY')")
    public ResponseEntity<List<AttendanceDTO>> getByStudent(@PathVariable Long studentId,
                                                            Principal principal,
                                                            Authentication authentication) {
        return ResponseEntity.ok(attendanceService.getByStudentForActor(
                studentId,
                principal.getName(),
                isAdmin(authentication)
        ));
    }

    @GetMapping("/course/{courseId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY')")
    public ResponseEntity<List<AttendanceDTO>> getByCourse(@PathVariable Long courseId,
                                                           Principal principal,
                                                           Authentication authentication) {
        return ResponseEntity.ok(attendanceService.getByCourseForActor(
                courseId,
                principal.getName(),
                isAdmin(authentication)
        ));
    }

    private boolean isAdmin(Authentication authentication) {
        return authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
    }
}
