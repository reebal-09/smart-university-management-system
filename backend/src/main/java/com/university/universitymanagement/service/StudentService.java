package com.university.universitymanagement.service;

import com.university.universitymanagement.dto.StudentDTO;
import com.university.universitymanagement.entity.Role;
import com.university.universitymanagement.entity.Student;
import com.university.universitymanagement.entity.User;
import com.university.universitymanagement.repository.StudentRepository;
import com.university.universitymanagement.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class StudentService {

    private final StudentRepository studentRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailNotificationService emailNotificationService;
    private final AuditLogService auditLogService;

    @Transactional
    public StudentDTO create(StudentDTO dto) {
        if (userRepository.existsByEmail(dto.getEmail())) {
            throw new RuntimeException("Email already exists");
        }

        User user = User.builder()
                .firstName(dto.getFirstName())
                .lastName(dto.getLastName())
                .email(dto.getEmail())
                .password(passwordEncoder.encode(resolvePassword(dto.getPassword(), "Student@123")))
                .role(Role.STUDENT)
                .enabled(true)
                .build();
        User savedUser = userRepository.save(user);

        Student student = mapToEntity(dto);
        student.setUser(savedUser);
        Student savedStudent = studentRepository.save(student);
        auditLogService.record("CREATE", "Student", savedStudent.getId(), "Student account created for " + savedStudent.getEmail());
        emailNotificationService.sendNotification(
                savedStudent.getEmail(),
                "University Portal Student Account Created",
                "Hello " + savedStudent.getFirstName() + ",\n\nYour student account has been created.\nEmail: " + savedStudent.getEmail() + "\nDefault Password: " + resolvePassword(dto.getPassword(), "Student@123") + "\n\nPlease login and change your password if required."
        );
        return mapToDTO(savedStudent);
    }

    public List<StudentDTO> getAll() {
        return studentRepository.findAll()
                .stream().map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    public StudentDTO getById(Long id) {
        return mapToDTO(studentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Student not found")));
    }

    public StudentDTO getByCurrentUserEmail(String email) {
        return mapToDTO(studentRepository.findByUserEmail(email)
                .orElseThrow(() -> new RuntimeException("Student profile not found for current user")));
    }

    @Transactional
    public StudentDTO update(Long id, StudentDTO dto) {
        Student student = studentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Student not found"));
        student.setStudentId(dto.getStudentId());
        student.setFirstName(dto.getFirstName());
        student.setLastName(dto.getLastName());
        student.setEmail(dto.getEmail());
        student.setPhone(dto.getPhone());
        student.setProgram(dto.getProgram());
        student.setSemester(dto.getSemester());

        if (student.getUser() != null) {
            User user = student.getUser();
            user.setFirstName(dto.getFirstName());
            user.setLastName(dto.getLastName());
            user.setEmail(dto.getEmail());
            if (StringUtils.hasText(dto.getPassword())) {
                user.setPassword(passwordEncoder.encode(dto.getPassword()));
            }
            userRepository.save(user);
        }

        Student savedStudent = studentRepository.save(student);
        auditLogService.record("UPDATE", "Student", savedStudent.getId(), "Student profile updated for " + savedStudent.getEmail());
        return mapToDTO(savedStudent);
    }

    public void delete(Long id) {
        Student student = studentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Student not found"));
        User user = student.getUser();
        studentRepository.delete(student);
        if (user != null) {
            userRepository.delete(user);
        }
        auditLogService.record("DELETE", "Student", id, "Student deleted: " + student.getEmail());
    }

    private String resolvePassword(String password, String defaultPassword) {
        return StringUtils.hasText(password) ? password : defaultPassword;
    }

    private StudentDTO mapToDTO(Student s) {
        StudentDTO dto = new StudentDTO();
        dto.setId(s.getId());
        dto.setStudentId(s.getStudentId());
        dto.setFirstName(s.getFirstName());
        dto.setLastName(s.getLastName());
        dto.setEmail(s.getEmail());
        dto.setPhone(s.getPhone());
        dto.setProgram(s.getProgram());
        dto.setSemester(s.getSemester());
        return dto;
    }

    private Student mapToEntity(StudentDTO dto) {
        return Student.builder()
                .studentId(dto.getStudentId())
                .firstName(dto.getFirstName())
                .lastName(dto.getLastName())
                .email(dto.getEmail())
                .phone(dto.getPhone())
                .program(dto.getProgram())
                .semester(dto.getSemester())
                .build();
    }
}
