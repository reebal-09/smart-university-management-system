package com.university.universitymanagement.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
public class AssignmentDTO {
    private Long id;

    @NotNull
    private Long courseId;
    private String courseName;

    @NotBlank
    private String title;

    private String description;
    private LocalDate dueDate;
    private String fileUrl;
    private String originalFileName;

    private Long createdById;
    private String createdByName;
    private LocalDateTime createdAt;

    private boolean submittedByCurrentStudent;
    private Long mySubmissionId;
    private String mySubmissionStatus;
}
