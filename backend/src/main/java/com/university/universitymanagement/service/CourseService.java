package com.university.universitymanagement.service;

import com.university.universitymanagement.dto.CourseDTO;
import com.university.universitymanagement.entity.Course;
import com.university.universitymanagement.entity.Faculty;
import com.university.universitymanagement.repository.CourseRepository;
import com.university.universitymanagement.repository.EnrollmentRepository;
import com.university.universitymanagement.repository.FacultyRepository;
import com.university.universitymanagement.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CourseService {

    private final CourseRepository courseRepository;
    private final FacultyRepository facultyRepository;
    private final StudentRepository studentRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final AuditLogService auditLogService;

    public CourseDTO create(CourseDTO dto) {
        Faculty faculty = facultyRepository.findById(dto.getFacultyId())
                .orElseThrow(() -> new RuntimeException("Faculty not found"));
        Course course = Course.builder()
                .courseCode(dto.getCourseCode())
                .courseName(dto.getCourseName())
                .description(dto.getDescription())
                .creditHours(dto.getCreditHours())
                .faculty(faculty)
                .build();
        Course savedCourse = courseRepository.save(course);
        auditLogService.record("CREATE", "Course", savedCourse.getId(), "Course created: " + savedCourse.getCourseName());
        return mapToDTO(savedCourse);
    }

    public List<CourseDTO> getAll() {
        return courseRepository.findAll()
                .stream().map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    public List<CourseDTO> getVisibleCourses(String email, String authority) {
        if ("ROLE_ADMIN".equals(authority)) {
            return getAll();
        }
        if ("ROLE_FACULTY".equals(authority)) {
            return getByFacultyEmail(email);
        }
        if ("ROLE_STUDENT".equals(authority)) {
            return getByStudentEmail(email);
        }
        throw new RuntimeException("Unauthorized course access");
    }

    public CourseDTO getById(Long id) {
        return mapToDTO(courseRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Course not found")));
    }

    public CourseDTO update(Long id, CourseDTO dto) {
        Course course = courseRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Course not found"));
        course.setCourseCode(dto.getCourseCode());
        course.setCourseName(dto.getCourseName());
        course.setDescription(dto.getDescription());
        course.setCreditHours(dto.getCreditHours());
        if (dto.getFacultyId() != null) {
            Faculty faculty = facultyRepository.findById(dto.getFacultyId())
                    .orElseThrow(() -> new RuntimeException("Faculty not found"));
            course.setFaculty(faculty);
        }
        Course savedCourse = courseRepository.save(course);
        auditLogService.record("UPDATE", "Course", savedCourse.getId(), "Course updated: " + savedCourse.getCourseName());
        return mapToDTO(savedCourse);
    }

    public void delete(Long id) {
        Course course = courseRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Course not found"));
        courseRepository.delete(course);
        auditLogService.record("DELETE", "Course", id, "Course deleted: " + course.getCourseName());
    }

    public boolean isCourseAssignedToFaculty(Long courseId, String facultyEmail) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Course not found"));
        return course.getFaculty() != null
                && course.getFaculty().getUser() != null
                && facultyEmail.equals(course.getFaculty().getUser().getEmail());
    }

    public List<CourseDTO> getByFacultyEmail(String facultyEmail) {
        Faculty faculty = facultyRepository.findByUserEmail(facultyEmail)
                .orElseThrow(() -> new RuntimeException("Faculty profile not found"));
        return courseRepository.findByFacultyId(faculty.getId())
                .stream().map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    public List<CourseDTO> getByStudentEmail(String studentEmail) {
        var student = studentRepository.findByUserEmail(studentEmail)
                .orElseThrow(() -> new RuntimeException("Student profile not found"));
        return enrollmentRepository.findByStudentId(student.getId())
                .stream()
                .map(enrollment -> enrollment.getCourse())
                .distinct()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    private CourseDTO mapToDTO(Course c) {
        CourseDTO dto = new CourseDTO();
        dto.setId(c.getId());
        dto.setCourseCode(c.getCourseCode());
        dto.setCourseName(c.getCourseName());
        dto.setDescription(c.getDescription());
        dto.setCreditHours(c.getCreditHours());
        if (c.getFaculty() != null) {
            dto.setFacultyId(c.getFaculty().getId());
            dto.setFacultyName(c.getFaculty().getFirstName() + " " + c.getFaculty().getLastName());
        }
        return dto;
    }
}
