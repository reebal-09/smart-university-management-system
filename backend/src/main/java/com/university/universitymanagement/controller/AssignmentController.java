package com.university.universitymanagement.controller;

import com.university.universitymanagement.dto.AssignmentDTO;
import com.university.universitymanagement.dto.AssignmentSubmissionDTO;
import com.university.universitymanagement.entity.Role;
import com.university.universitymanagement.service.AssignmentService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.security.Principal;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/assignments")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class AssignmentController {

    private final AssignmentService assignmentService;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY')")
    public ResponseEntity<AssignmentDTO> createAssignment(
            @RequestParam Long courseId,
            @RequestParam String title,
            @RequestParam(required = false) String description,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dueDate,
            @RequestPart(required = false) MultipartFile file,
            Principal principal,
            Authentication authentication) {
        return ResponseEntity.ok(assignmentService.create(
                courseId,
                title,
                description,
                dueDate,
                file,
                principal.getName(),
                isAdmin(authentication)
        ));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY', 'STUDENT')")
    public ResponseEntity<List<AssignmentDTO>> getAssignments(Principal principal, Authentication authentication) {
        return ResponseEntity.ok(assignmentService.getAssignmentsForActor(principal.getName(), extractRole(authentication)));
    }

    @GetMapping("/course/{courseId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY', 'STUDENT')")
    public ResponseEntity<List<AssignmentDTO>> getByCourse(@PathVariable Long courseId,
                                                           Principal principal,
                                                           Authentication authentication) {
        return ResponseEntity.ok(assignmentService.getByCourseForActor(courseId, principal.getName(), extractRole(authentication)));
    }

    @PostMapping(value = "/{assignmentId}/submit", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<AssignmentSubmissionDTO> submitAssignment(
            @PathVariable Long assignmentId,
            @RequestPart MultipartFile file,
            Principal principal) {
        return ResponseEntity.ok(assignmentService.submit(assignmentId, file, principal.getName()));
    }

    @GetMapping("/submissions")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY', 'STUDENT')")
    public ResponseEntity<List<AssignmentSubmissionDTO>> getVisibleSubmissions(Principal principal,
                                                                               Authentication authentication) {
        return ResponseEntity.ok(assignmentService.getAllVisibleSubmissions(principal.getName(), extractRole(authentication)));
    }

    @GetMapping("/{assignmentId}/submissions")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY', 'STUDENT')")
    public ResponseEntity<List<AssignmentSubmissionDTO>> getSubmissionsForAssignment(@PathVariable Long assignmentId,
                                                                                    Principal principal,
                                                                                    Authentication authentication) {
        return ResponseEntity.ok(assignmentService.getSubmissionsForAssignment(assignmentId, principal.getName(), extractRole(authentication)));
    }

    @PostMapping("/submissions/{submissionId}/grade")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY')")
    public ResponseEntity<AssignmentSubmissionDTO> gradeSubmission(@PathVariable Long submissionId,
                                                                  @RequestParam Double marks,
                                                                  @RequestParam(required = false) String feedback,
                                                                  Principal principal,
                                                                  Authentication authentication) {
        return ResponseEntity.ok(assignmentService.gradeSubmission(
                submissionId,
                marks,
                feedback,
                principal.getName(),
                isAdmin(authentication)
        ));
    }

    private boolean isAdmin(Authentication authentication) {
        return authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
    }

    private Role extractRole(Authentication authentication) {
        return authentication.getAuthorities().stream()
                .map(a -> a.getAuthority().replace("ROLE_", ""))
                .findFirst()
                .map(Role::valueOf)
                .orElseThrow(() -> new RuntimeException("Role not found"));
    }
}
