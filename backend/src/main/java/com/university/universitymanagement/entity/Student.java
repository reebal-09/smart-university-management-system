package com.university.universitymanagement.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "students")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Student {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String studentId;
    private String firstName;
    private String lastName;
    private String email;
    private String phone;
    private String program;
    private int semester;

    @OneToOne
    @JoinColumn(name = "user_id")
    private User user;
}