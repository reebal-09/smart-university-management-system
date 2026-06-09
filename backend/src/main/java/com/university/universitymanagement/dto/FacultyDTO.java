package com.university.universitymanagement.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class FacultyDTO {
    private Long id;

    @NotBlank
    private String facultyId;

    @NotBlank
    private String firstName;

    @NotBlank
    private String lastName;

    @Email
    private String email;

    private String password;
    private String phone;
    private String department;
    private String designation;
}
