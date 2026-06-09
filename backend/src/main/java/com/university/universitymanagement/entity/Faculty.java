package com.university.universitymanagement.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "faculty")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Faculty {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String facultyId;
    private String firstName;
    private String lastName;
    private String email;
    private String phone;
    private String department;
    private String designation;

    @OneToOne
    @JoinColumn(name = "user_id")
    private User user;
}