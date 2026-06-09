package com.university.universitymanagement.service;

import com.university.universitymanagement.dto.AuthRequest;
import com.university.universitymanagement.dto.AuthResponse;
import com.university.universitymanagement.dto.RegisterRequest;
import com.university.universitymanagement.entity.Role;
import com.university.universitymanagement.entity.Student;
import com.university.universitymanagement.entity.User;
import com.university.universitymanagement.repository.StudentRepository;
import com.university.universitymanagement.repository.UserRepository;
import com.university.universitymanagement.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final StudentRepository studentRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final EmailNotificationService emailNotificationService;
    private final AuditLogService auditLogService;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already exists");
        }

        // Public registration is intentionally restricted to STUDENT only.
        // Admin/Faculty accounts must be created by an existing Admin.
        User user = User.builder()
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(Role.STUDENT)
                .enabled(true)
                .build();

        User saved = userRepository.save(user);

        Student student = Student.builder()
                .studentId("STU-" + String.format("%04d", saved.getId()))
                .firstName(saved.getFirstName())
                .lastName(saved.getLastName())
                .email(saved.getEmail())
                .program("Not Assigned")
                .semester(1)
                .user(saved)
                .build();
        Student savedStudent = studentRepository.save(student);
        auditLogService.record("REGISTER", "Student", savedStudent.getId(), "Public student registration for " + saved.getEmail());
        emailNotificationService.sendNotification(
                saved.getEmail(),
                "University Portal Registration Successful",
                "Hello " + saved.getFirstName() + ",\n\nYour student account has been registered successfully."
        );

        String token = jwtUtil.generateToken(saved.getEmail(), saved.getRole().name());
        return new AuthResponse(token, saved.getRole().name(), saved.getEmail(), saved.getId());
    }

    public AuthResponse login(AuthRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new RuntimeException("Invalid password");
        }

        String token = jwtUtil.generateToken(user.getEmail(), user.getRole().name());
        return new AuthResponse(token, user.getRole().name(), user.getEmail(), user.getId());
    }
}
