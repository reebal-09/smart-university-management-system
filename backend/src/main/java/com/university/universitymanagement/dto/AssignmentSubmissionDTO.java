package com.university.universitymanagement.dto;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class AssignmentSubmissionDTO {
    private Long id;
    private Long assignmentId;
    private String assignmentTitle;
    private Long courseId;
    private String courseName;
    private Long studentId;
    private String studentName;
    private String fileUrl;
    private String originalFileName;
    private LocalDateTime submittedAt;
    private String status;
    private Double marks;
    private String feedback;
}
