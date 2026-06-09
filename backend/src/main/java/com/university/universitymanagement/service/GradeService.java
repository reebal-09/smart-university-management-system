package com.university.universitymanagement.service;

import com.university.universitymanagement.dto.GradeDTO;
import com.university.universitymanagement.entity.Course;
import com.university.universitymanagement.entity.Grade;
import com.university.universitymanagement.entity.Student;
import com.university.universitymanagement.repository.CourseRepository;
import com.university.universitymanagement.repository.EnrollmentRepository;
import com.university.universitymanagement.repository.GradeRepository;
import com.university.universitymanagement.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class GradeService {

    private final GradeRepository gradeRepository;
    private final StudentRepository studentRepository;
    private final CourseRepository courseRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final EmailNotificationService emailNotificationService;
    private final AuditLogService auditLogService;

    @Transactional
    public GradeDTO create(GradeDTO dto) {
        Student student = studentRepository.findById(dto.getStudentId())
                .orElseThrow(() -> new RuntimeException("Student not found"));
        Course course = courseRepository.findById(dto.getCourseId())
                .orElseThrow(() -> new RuntimeException("Course not found"));

        if (!enrollmentRepository.existsByStudentIdAndCourseId(student.getId(), course.getId())) {
            throw new RuntimeException("Student is not enrolled in this course");
        }

        Grade grade = gradeRepository.findByStudentIdAndCourseId(student.getId(), course.getId())
                .orElse(Grade.builder().student(student).course(course).build());
        grade.setMarks(dto.getMarks());
        grade.setGrade(resolveGrade(dto.getMarks()));
        grade.setRemarks(dto.getRemarks());

        log.info("Grade saved: studentId={}, courseId={}, marks={}, grade={}",
                student.getId(), course.getId(), dto.getMarks(), grade.getGrade());
        Grade savedGrade = gradeRepository.save(grade);
        auditLogService.record("UPSERT", "Grade", savedGrade.getId(), "Grade saved for " + student.getEmail() + " in " + course.getCourseName() + ": " + savedGrade.getMarks());
        emailNotificationService.sendNotification(
                student.getEmail(),
                "Grade Updated: " + course.getCourseName(),
                "Hello " + student.getFirstName() + ",\n\nYour grade has been updated for " + course.getCourseName() + ".\nMarks: " + savedGrade.getMarks() + "\nGrade: " + savedGrade.getGrade()
        );
        return mapToDTO(savedGrade);
    }

    public GradeDTO createForActor(GradeDTO dto, String actorEmail, boolean admin) {
        if (!admin) {
            assertFacultyOwnsCourse(dto.getCourseId(), actorEmail);
        }
        return create(dto);
    }

    public List<GradeDTO> getByStudent(Long studentId) {
        return gradeRepository.findByStudentId(studentId)
                .stream().map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    public List<GradeDTO> getByStudentForActor(Long studentId, String actorEmail, boolean admin) {
        List<Grade> records = gradeRepository.findByStudentId(studentId);
        if (!admin) {
            records = records.stream()
                    .filter(g -> isFacultyAssignedToCourse(g.getCourse(), actorEmail))
                    .collect(Collectors.toList());
        }
        return records.stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    public List<GradeDTO> getByCurrentStudentEmail(String email) {
        Student student = studentRepository.findByUserEmail(email)
                .orElseThrow(() -> new RuntimeException("Student profile not found"));
        return getByStudent(student.getId());
    }

    public List<GradeDTO> getByCourse(Long courseId) {
        return gradeRepository.findByCourseId(courseId)
                .stream().map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    public List<GradeDTO> getByCourseForActor(Long courseId, String actorEmail, boolean admin) {
        if (!admin) {
            assertFacultyOwnsCourse(courseId, actorEmail);
        }
        return getByCourse(courseId);
    }

    private void assertFacultyOwnsCourse(Long courseId, String actorEmail) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Course not found"));
        if (!isFacultyAssignedToCourse(course, actorEmail)) {
            throw new RuntimeException("You are not assigned to this course");
        }
    }

    private boolean isFacultyAssignedToCourse(Course course, String actorEmail) {
        return course.getFaculty() != null
                && course.getFaculty().getUser() != null
                && actorEmail.equals(course.getFaculty().getUser().getEmail());
    }

    private String resolveGrade(Double marks) {
        if (marks == null) return "N/A";
        if (marks >= 85) return "A";
        if (marks >= 75) return "B";
        if (marks >= 65) return "C";
        if (marks >= 50) return "D";
        return "F";
    }

    private GradeDTO mapToDTO(Grade g) {
        GradeDTO dto = new GradeDTO();
        dto.setId(g.getId());
        dto.setStudentId(g.getStudent().getId());
        dto.setStudentName(g.getStudent().getFirstName() + " " + g.getStudent().getLastName());
        dto.setCourseId(g.getCourse().getId());
        dto.setCourseName(g.getCourse().getCourseName());
        dto.setMarks(g.getMarks());
        dto.setGrade(g.getGrade());
        dto.setRemarks(g.getRemarks());
        return dto;
    }
}
