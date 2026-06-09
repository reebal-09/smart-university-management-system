package com.university.universitymanagement.controller;

import com.university.universitymanagement.dto.GradeDTO;
import com.university.universitymanagement.service.GradeService;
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
@RequestMapping("/api/grades")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class GradeController {

    private final GradeService gradeService;

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY')")
    public ResponseEntity<GradeDTO> create(@Valid @RequestBody GradeDTO dto,
                                           Principal principal,
                                           Authentication authentication) {
        return ResponseEntity.ok(gradeService.createForActor(
                dto,
                principal.getName(),
                isAdmin(authentication)
        ));
    }

    @GetMapping("/me")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<List<GradeDTO>> getMyGrades(Principal principal) {
        return ResponseEntity.ok(gradeService.getByCurrentStudentEmail(principal.getName()));
    }

    @GetMapping("/student/{studentId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY')")
    public ResponseEntity<List<GradeDTO>> getByStudent(@PathVariable Long studentId,
                                                       Principal principal,
                                                       Authentication authentication) {
        return ResponseEntity.ok(gradeService.getByStudentForActor(
                studentId,
                principal.getName(),
                isAdmin(authentication)
        ));
    }

    @GetMapping("/course/{courseId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY')")
    public ResponseEntity<List<GradeDTO>> getByCourse(@PathVariable Long courseId,
                                                      Principal principal,
                                                      Authentication authentication) {
        return ResponseEntity.ok(gradeService.getByCourseForActor(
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
