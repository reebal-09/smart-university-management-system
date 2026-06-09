package com.university.universitymanagement.service;

import com.university.universitymanagement.dto.EnrollmentDTO;
import com.university.universitymanagement.entity.Course;
import com.university.universitymanagement.entity.Enrollment;
import com.university.universitymanagement.entity.EnrollmentStatus;
import com.university.universitymanagement.entity.Student;
import com.university.universitymanagement.repository.CourseRepository;
import com.university.universitymanagement.repository.EnrollmentRepository;
import com.university.universitymanagement.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class EnrollmentService {

    private final EnrollmentRepository enrollmentRepository;
    private final StudentRepository studentRepository;
    private final CourseRepository courseRepository;
    private final EmailNotificationService emailNotificationService;
    private final AuditLogService auditLogService;

    public EnrollmentDTO enroll(EnrollmentDTO dto) {
        if (enrollmentRepository.existsByStudentIdAndCourseId(
                dto.getStudentId(), dto.getCourseId())) {
            throw new RuntimeException("Student already enrolled in this course");
        }
        Student student = studentRepository.findById(dto.getStudentId())
                .orElseThrow(() -> new RuntimeException("Student not found"));
        Course course = courseRepository.findById(dto.getCourseId())
                .orElseThrow(() -> new RuntimeException("Course not found"));
        Enrollment enrollment = Enrollment.builder()
                .student(student)
                .course(course)
                .enrollmentDate(LocalDate.now())
                .status(EnrollmentStatus.ACTIVE)
                .build();
        Enrollment savedEnrollment = enrollmentRepository.save(enrollment);
        auditLogService.record("CREATE", "Enrollment", savedEnrollment.getId(), "Student " + student.getEmail() + " enrolled in " + course.getCourseName());
        emailNotificationService.sendNotification(
                student.getEmail(),
                "Course Enrollment Confirmation",
                "Hello " + student.getFirstName() + ",\n\nYou have been enrolled in course: " + course.getCourseName() + "."
        );
        return mapToDTO(savedEnrollment);
    }

    public List<EnrollmentDTO> getByStudent(Long studentId) {
        return enrollmentRepository.findByStudentId(studentId)
                .stream().map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    public List<EnrollmentDTO> getByCurrentStudentEmail(String email) {
        Student student = studentRepository.findByUserEmail(email)
                .orElseThrow(() -> new RuntimeException("Student profile not found"));
        return getByStudent(student.getId());
    }

    public List<EnrollmentDTO> getByCourse(Long courseId) {
        return enrollmentRepository.findByCourseId(courseId)
                .stream().map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    public List<EnrollmentDTO> getByCourseForActor(Long courseId, String actorEmail, boolean admin) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Course not found"));
        if (!admin && (course.getFaculty() == null
                || course.getFaculty().getUser() == null
                || !actorEmail.equals(course.getFaculty().getUser().getEmail()))) {
            throw new RuntimeException("You are not assigned to this course");
        }
        return getByCourse(courseId);
    }

    private EnrollmentDTO mapToDTO(Enrollment e) {
        EnrollmentDTO dto = new EnrollmentDTO();
        dto.setId(e.getId());
        dto.setStudentId(e.getStudent().getId());
        dto.setStudentName(e.getStudent().getFirstName() + " " + e.getStudent().getLastName());
        dto.setCourseId(e.getCourse().getId());
        dto.setCourseName(e.getCourse().getCourseName());
        dto.setEnrollmentDate(e.getEnrollmentDate());
        dto.setStatus(e.getStatus().name());
        return dto;
    }
}
