package com.university.universitymanagement.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CourseDTO {
    private Long id;

    @NotBlank
    private String courseCode;

    @NotBlank
    private String courseName;

    private String description;
    private int creditHours;
    private Long facultyId;
    private String facultyName;
}