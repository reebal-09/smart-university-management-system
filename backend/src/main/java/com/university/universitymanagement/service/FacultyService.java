package com.university.universitymanagement.service;

import com.university.universitymanagement.dto.FacultyDTO;
import com.university.universitymanagement.entity.Assignment;
import com.university.universitymanagement.entity.Course;
import com.university.universitymanagement.entity.Faculty;
import com.university.universitymanagement.entity.Role;
import com.university.universitymanagement.entity.User;
import com.university.universitymanagement.repository.AssignmentRepository;
import com.university.universitymanagement.repository.CourseRepository;
import com.university.universitymanagement.repository.FacultyRepository;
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
public class FacultyService {

    private final FacultyRepository facultyRepository;
    private final UserRepository userRepository;
    private final CourseRepository courseRepository;
    private final AssignmentRepository assignmentRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailNotificationService emailNotificationService;
    private final AuditLogService auditLogService;

    @Transactional
    public FacultyDTO create(FacultyDTO dto) {
        if (userRepository.existsByEmail(dto.getEmail())) {
            throw new RuntimeException("Email already exists");
        }

        User user = User.builder()
                .firstName(dto.getFirstName())
                .lastName(dto.getLastName())
                .email(dto.getEmail())
                .password(passwordEncoder.encode(resolvePassword(dto.getPassword(), "Faculty@123")))
                .role(Role.FACULTY)
                .enabled(true)
                .build();

        User savedUser = userRepository.save(user);

        Faculty faculty = mapToEntity(dto);
        faculty.setUser(savedUser);

        Faculty savedFaculty = facultyRepository.save(faculty);

        auditLogService.record(
                "CREATE",
                "Faculty",
                savedFaculty.getId(),
                "Faculty account created for " + savedFaculty.getEmail()
        );

        emailNotificationService.sendNotification(
                savedFaculty.getEmail(),
                "University Portal Faculty Account Created",
                "Hello " + savedFaculty.getFirstName()
                        + ",\n\nYour faculty account has been created."
                        + "\nEmail: " + savedFaculty.getEmail()
                        + "\nDefault Password: " + resolvePassword(dto.getPassword(), "Faculty@123")
                        + "\n\nPlease login and change your password if required."
        );

        return mapToDTO(savedFaculty);
    }

    public List<FacultyDTO> getAll() {
        return facultyRepository.findAll()
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    public FacultyDTO getById(Long id) {
        return mapToDTO(
                facultyRepository.findById(id)
                        .orElseThrow(() -> new RuntimeException("Faculty not found"))
        );
    }

    public FacultyDTO getByCurrentUserEmail(String email) {
        return mapToDTO(
                facultyRepository.findByUserEmail(email)
                        .orElseThrow(() -> new RuntimeException("Faculty profile not found for current user"))
        );
    }

    @Transactional
    public FacultyDTO update(Long id, FacultyDTO dto) {
        Faculty faculty = facultyRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Faculty not found"));

        faculty.setFacultyId(dto.getFacultyId());
        faculty.setFirstName(dto.getFirstName());
        faculty.setLastName(dto.getLastName());
        faculty.setEmail(dto.getEmail());
        faculty.setPhone(dto.getPhone());
        faculty.setDepartment(dto.getDepartment());
        faculty.setDesignation(dto.getDesignation());

        if (faculty.getUser() != null) {
            User user = faculty.getUser();
            user.setFirstName(dto.getFirstName());
            user.setLastName(dto.getLastName());
            user.setEmail(dto.getEmail());

            if (StringUtils.hasText(dto.getPassword())) {
                user.setPassword(passwordEncoder.encode(dto.getPassword()));
            }

            userRepository.save(user);
        }

        Faculty savedFaculty = facultyRepository.save(faculty);

        auditLogService.record(
                "UPDATE",
                "Faculty",
                savedFaculty.getId(),
                "Faculty profile updated for " + savedFaculty.getEmail()
        );

        return mapToDTO(savedFaculty);
    }

    @Transactional
    public void delete(Long id) {
        Faculty faculty = facultyRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Faculty not found"));

        String facultyEmail = faculty.getEmail();
        User user = faculty.getUser();

        /*
         * Important:
         * Faculty cannot be deleted directly if courses or assignments still reference it.
         * So first we unassign this faculty from courses and assignments.
         * Courses will remain in the system, only faculty_id becomes null.
         */

        List<Course> assignedCourses = courseRepository.findByFacultyId(id);
        for (Course course : assignedCourses) {
            course.setFaculty(null);
        }
        courseRepository.saveAll(assignedCourses);

        List<Assignment> createdAssignments = assignmentRepository.findByCreatedById(id);
        for (Assignment assignment : createdAssignments) {
            assignment.setCreatedBy(null);
        }
        assignmentRepository.saveAll(createdAssignments);

        faculty.setUser(null);
        facultyRepository.save(faculty);

        facultyRepository.delete(faculty);

        if (user != null) {
            userRepository.delete(user);
        }

        auditLogService.record(
                "DELETE",
                "Faculty",
                id,
                "Faculty deleted and unassigned from courses: " + facultyEmail
        );
    }

    private String resolvePassword(String password, String defaultPassword) {
        return StringUtils.hasText(password) ? password : defaultPassword;
    }

    private FacultyDTO mapToDTO(Faculty f) {
        FacultyDTO dto = new FacultyDTO();
        dto.setId(f.getId());
        dto.setFacultyId(f.getFacultyId());
        dto.setFirstName(f.getFirstName());
        dto.setLastName(f.getLastName());
        dto.setEmail(f.getEmail());
        dto.setPhone(f.getPhone());
        dto.setDepartment(f.getDepartment());
        dto.setDesignation(f.getDesignation());
        return dto;
    }

    private Faculty mapToEntity(FacultyDTO dto) {
        return Faculty.builder()
                .facultyId(dto.getFacultyId())
                .firstName(dto.getFirstName())
                .lastName(dto.getLastName())
                .email(dto.getEmail())
                .phone(dto.getPhone())
                .department(dto.getDepartment())
                .designation(dto.getDesignation())
                .build();
    }
}