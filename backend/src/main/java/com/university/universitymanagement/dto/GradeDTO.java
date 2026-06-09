package com.university.universitymanagement.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class GradeDTO {
    private Long id;

    @NotNull
    private Long studentId;
    private String studentName;

    @NotNull
    private Long courseId;
    private String courseName;

    @NotNull
    @DecimalMin(value = "0.0")
    @DecimalMax(value = "100.0")
    private Double marks;

    private String grade;
    private String remarks;
}
