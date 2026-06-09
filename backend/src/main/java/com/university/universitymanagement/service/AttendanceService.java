package com.university.universitymanagement.service;

import com.university.universitymanagement.dto.AttendanceDTO;
import com.university.universitymanagement.entity.Attendance;
import com.university.universitymanagement.entity.AttendanceStatus;
import com.university.universitymanagement.entity.Course;
import com.university.universitymanagement.entity.Student;
import com.university.universitymanagement.repository.AttendanceRepository;
import com.university.universitymanagement.repository.CourseRepository;
import com.university.universitymanagement.repository.EnrollmentRepository;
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
public class AttendanceService {

    private final AttendanceRepository attendanceRepository;
    private final StudentRepository studentRepository;
    private final CourseRepository courseRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final AuditLogService auditLogService;

    @Transactional
    public AttendanceDTO create(AttendanceDTO dto) {
        Student student = studentRepository.findById(dto.getStudentId())
                .orElseThrow(() -> new RuntimeException("Student not found"));
        Course course = courseRepository.findById(dto.getCourseId())
                .orElseThrow(() -> new RuntimeException("Course not found"));

        if (!enrollmentRepository.existsByStudentIdAndCourseId(student.getId(), course.getId())) {
            throw new RuntimeException("Student is not enrolled in this course");
        }

        AttendanceStatus status = AttendanceStatus.valueOf(dto.getStatus().toUpperCase());
        Attendance attendance = attendanceRepository
                .findByStudentIdAndCourseIdAndDate(student.getId(), course.getId(), dto.getDate())
                .orElse(Attendance.builder()
                        .student(student)
                        .course(course)
                        .date(dto.getDate())
                        .build());

        attendance.setStatus(status);
        log.info("Attendance saved: studentId={}, courseId={}, date={}, status={}",
                student.getId(), course.getId(), dto.getDate(), status);
        Attendance savedAttendance = attendanceRepository.save(attendance);
        auditLogService.record("UPSERT", "Attendance", savedAttendance.getId(), "Attendance marked " + status + " for " + student.getEmail() + " in " + course.getCourseName());
        return mapToDTO(savedAttendance);
    }

    public AttendanceDTO createForActor(AttendanceDTO dto, String actorEmail, boolean admin) {
        if (!admin) {
            assertFacultyOwnsCourse(dto.getCourseId(), actorEmail);
        }
        return create(dto);
    }

    public List<AttendanceDTO> getByStudent(Long studentId) {
        return attendanceRepository.findByStudentId(studentId)
                .stream().map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    public List<AttendanceDTO> getByStudentForActor(Long studentId, String actorEmail, boolean admin) {
        List<Attendance> records = attendanceRepository.findByStudentId(studentId);
        if (!admin) {
            records = records.stream()
                    .filter(a -> isFacultyAssignedToCourse(a.getCourse(), actorEmail))
                    .collect(Collectors.toList());
        }
        return records.stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    public List<AttendanceDTO> getByCurrentStudentEmail(String email) {
        Student student = studentRepository.findByUserEmail(email)
                .orElseThrow(() -> new RuntimeException("Student profile not found"));
        return getByStudent(student.getId());
    }

    public List<AttendanceDTO> getByCourse(Long courseId) {
        return attendanceRepository.findByCourseId(courseId)
                .stream().map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    public List<AttendanceDTO> getByCourseForActor(Long courseId, String actorEmail, boolean admin) {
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

    private AttendanceDTO mapToDTO(Attendance a) {
        AttendanceDTO dto = new AttendanceDTO();
        dto.setId(a.getId());
        dto.setStudentId(a.getStudent().getId());
        dto.setStudentName(a.getStudent().getFirstName() + " " + a.getStudent().getLastName());
        dto.setCourseId(a.getCourse().getId());
        dto.setCourseName(a.getCourse().getCourseName());
        dto.setDate(a.getDate());
        dto.setStatus(a.getStatus().name());
        return dto;
    }
}
