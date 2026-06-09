package com.university.universitymanagement.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;

@Data
public class AttendanceDTO {
    private Long id;

    @NotNull
    private Long studentId;
    private String studentName;

    @NotNull
    private Long courseId;
    private String courseName;

    @NotNull
    private LocalDate date;

    @NotBlank
    private String status;
}
