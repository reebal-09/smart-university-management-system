package com.university.universitymanagement.service;

import com.university.universitymanagement.dto.ChartPointDTO;
import com.university.universitymanagement.dto.DashboardStatsDTO;
import com.university.universitymanagement.entity.Assignment;
import com.university.universitymanagement.entity.Attendance;
import com.university.universitymanagement.entity.AttendanceStatus;
import com.university.universitymanagement.entity.Course;
import com.university.universitymanagement.entity.Enrollment;
import com.university.universitymanagement.entity.Faculty;
import com.university.universitymanagement.entity.Grade;
import com.university.universitymanagement.entity.Role;
import com.university.universitymanagement.entity.Student;
import com.university.universitymanagement.entity.SubmissionStatus;
import com.university.universitymanagement.repository.AssignmentRepository;
import com.university.universitymanagement.repository.AssignmentSubmissionRepository;
import com.university.universitymanagement.repository.AttendanceRepository;
import com.university.universitymanagement.repository.CourseRepository;
import com.university.universitymanagement.repository.EnrollmentRepository;
import com.university.universitymanagement.repository.FacultyRepository;
import com.university.universitymanagement.repository.GradeRepository;
import com.university.universitymanagement.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private static final DateTimeFormatter CHART_DATE_FORMATTER = DateTimeFormatter.ofPattern("MMM d", Locale.ENGLISH);

    private final StudentRepository studentRepository;
    private final FacultyRepository facultyRepository;
    private final CourseRepository courseRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final AttendanceRepository attendanceRepository;
    private final GradeRepository gradeRepository;
    private final AssignmentRepository assignmentRepository;
    private final AssignmentSubmissionRepository submissionRepository;

    public DashboardStatsDTO getStats(String email, Role role) {
        if (role == Role.ADMIN) {
            return getAdminStats();
        }
        if (role == Role.FACULTY) {
            return getFacultyStats(email);
        }
        return getStudentStats(email);
    }

    private DashboardStatsDTO getAdminStats() {
        List<Attendance> attendance = attendanceRepository.findAll();
        List<Grade> grades = gradeRepository.findAll();
        List<String> notices = new ArrayList<>();
        long highRisk = calculateHighRiskStudents(studentRepository.findAll());
        long pendingSubmissions = submissionRepository.countByStatus(SubmissionStatus.SUBMITTED)
                + submissionRepository.countByStatus(SubmissionStatus.LATE);

        notices.add("Admin dashboard shows full university-wide statistics.");
        if (highRisk > 0) {
            notices.add(highRisk + " student(s) need attention due to low attendance, marks, or pending assignments.");
        }
        if (pendingSubmissions > 0) {
            notices.add(pendingSubmissions + " assignment submission(s) are waiting for grading.");
        }

        long totalStudents = studentRepository.count();
        long totalFaculty = facultyRepository.count();
        long totalCourses = courseRepository.count();
        long totalEnrollments = enrollmentRepository.count();
        long totalAssignments = assignmentRepository.count();
        long totalSubmissions = submissionRepository.count();

        return DashboardStatsDTO.builder()
                .role(Role.ADMIN.name())
                .totalStudents(totalStudents)
                .totalFaculty(totalFaculty)
                .totalCourses(totalCourses)
                .totalEnrollments(totalEnrollments)
                .totalAttendanceRecords(attendanceRepository.count())
                .totalGrades(gradeRepository.count())
                .totalAssignments(totalAssignments)
                .totalSubmissions(totalSubmissions)
                .pendingSubmissions(pendingSubmissions)
                .highRiskStudents(highRisk)
                .averageAttendancePercentage(calculateAttendancePercentage(attendance))
                .averageMarks(calculateAverageMarks(grades))
                .attendanceTrend(buildAttendanceTrend(attendance))
                .gradeDistribution(buildGradeDistribution(grades))
                .assignmentProgress(buildAssignmentProgress(totalAssignments, totalSubmissions, 0, pendingSubmissions))
                .moduleOverview(List.of(
                        chartPoint("Students", totalStudents),
                        chartPoint("Faculty", totalFaculty),
                        chartPoint("Courses", totalCourses),
                        chartPoint("Enrollments", totalEnrollments),
                        chartPoint("Assignments", totalAssignments),
                        chartPoint("Submissions", totalSubmissions)
                ))
                .notices(notices)
                .build();
    }

    private DashboardStatsDTO getFacultyStats(String email) {
        Faculty faculty = facultyRepository.findByUserEmail(email)
                .orElseThrow(() -> new RuntimeException("Faculty profile not found"));

        List<Course> courses = courseRepository.findByFacultyId(faculty.getId());
        List<Enrollment> enrollments = new ArrayList<>();
        List<Attendance> attendance = new ArrayList<>();
        List<Grade> grades = new ArrayList<>();
        List<Assignment> assignments = new ArrayList<>();

        for (Course course : courses) {
            enrollments.addAll(enrollmentRepository.findByCourseId(course.getId()));
            attendance.addAll(attendanceRepository.findByCourseId(course.getId()));
            grades.addAll(gradeRepository.findByCourseId(course.getId()));
            assignments.addAll(assignmentRepository.findByCourseId(course.getId()));
        }

        long submissions = courseSubmissionCount(courses);
        long pendingSubmissions = coursePendingSubmissionCount(courses);

        List<String> notices = new ArrayList<>();
        notices.add("Faculty dashboard is limited to assigned courses.");
        if (courses.isEmpty()) {
            notices.add("No course is assigned to this faculty yet.");
        }
        if (pendingSubmissions > 0) {
            notices.add(pendingSubmissions + " submission(s) are waiting for grading in your courses.");
        }

        return DashboardStatsDTO.builder()
                .role(Role.FACULTY.name())
                .myCourses(courses.size())
                .totalCourses(courses.size())
                .totalEnrollments(enrollments.size())
                .totalAttendanceRecords(attendance.size())
                .totalGrades(grades.size())
                .totalAssignments(assignments.size())
                .totalSubmissions(submissions)
                .pendingSubmissions(pendingSubmissions)
                .averageAttendancePercentage(calculateAttendancePercentage(attendance))
                .averageMarks(calculateAverageMarks(grades))
                .attendanceTrend(buildAttendanceTrend(attendance))
                .gradeDistribution(buildGradeDistribution(grades))
                .assignmentProgress(buildAssignmentProgress(assignments.size(), submissions, 0, pendingSubmissions))
                .moduleOverview(List.of(
                        chartPoint("My courses", courses.size()),
                        chartPoint("Enrollments", enrollments.size()),
                        chartPoint("Attendance", attendance.size()),
                        chartPoint("Grades", grades.size()),
                        chartPoint("Assignments", assignments.size()),
                        chartPoint("Submissions", submissions)
                ))
                .notices(notices)
                .build();
    }

    private DashboardStatsDTO getStudentStats(String email) {
        Student student = studentRepository.findByUserEmail(email)
                .orElseThrow(() -> new RuntimeException("Student profile not found"));

        List<Enrollment> enrollments = enrollmentRepository.findByStudentId(student.getId());
        List<Attendance> attendance = attendanceRepository.findByStudentId(student.getId());
        List<Grade> grades = gradeRepository.findByStudentId(student.getId());
        long totalAssignments = countAssignmentsForStudent(student);
        long totalSubmissions = submissionRepository.findByStudentId(student.getId()).size();
        long pendingAssignments = countPendingAssignmentsForStudent(student);

        double attendancePercentage = calculateAttendancePercentage(attendance);
        double averageMarks = calculateAverageMarks(grades);
        List<String> notices = new ArrayList<>();
        notices.add("Student dashboard is limited to your own data.");
        if (!attendance.isEmpty() && attendancePercentage < 75) {
            notices.add("Attendance is below 75%. Improve attendance to avoid shortage.");
        }
        if (!grades.isEmpty() && averageMarks < 50) {
            notices.add("Average marks are below passing range. Focus on weak courses.");
        }
        if (pendingAssignments > 0) {
            notices.add(pendingAssignments + " assignment(s) are pending submission.");
        }

        return DashboardStatsDTO.builder()
                .role(Role.STUDENT.name())
                .myEnrollments(enrollments.size())
                .totalCourses(enrollments.size())
                .totalAttendanceRecords(attendance.size())
                .totalGrades(grades.size())
                .totalAssignments(totalAssignments)
                .totalSubmissions(totalSubmissions)
                .pendingAssignments(pendingAssignments)
                .averageAttendancePercentage(attendancePercentage)
                .averageMarks(averageMarks)
                .highRiskStudents(isHighRisk(student) ? 1 : 0)
                .attendanceTrend(buildAttendanceTrend(attendance))
                .gradeDistribution(buildGradeDistribution(grades))
                .assignmentProgress(buildAssignmentProgress(totalAssignments, totalSubmissions, pendingAssignments, 0))
                .moduleOverview(List.of(
                        chartPoint("My courses", enrollments.size()),
                        chartPoint("Attendance", attendance.size()),
                        chartPoint("Grades", grades.size()),
                        chartPoint("Assignments", totalAssignments),
                        chartPoint("Submissions", totalSubmissions)
                ))
                .notices(notices)
                .build();
    }

    private long countAssignmentsForStudent(Student student) {
        return enrollmentRepository.findByStudentId(student.getId()).stream()
                .mapToLong(e -> assignmentRepository.findByCourseId(e.getCourse().getId()).size())
                .sum();
    }

    private long countPendingAssignmentsForStudent(Student student) {
        List<Enrollment> enrollments = enrollmentRepository.findByStudentId(student.getId());
        if (enrollments.isEmpty()) {
            return 0;
        }
        long pending = 0;
        for (Enrollment enrollment : enrollments) {
            for (Assignment assignment : assignmentRepository.findByCourseId(enrollment.getCourse().getId())) {
                if (!submissionRepository.existsByAssignmentIdAndStudentId(assignment.getId(), student.getId())) {
                    pending++;
                }
            }
        }
        return pending;
    }

    private long courseSubmissionCount(List<Course> courses) {
        if (courses.isEmpty()) {
            return 0;
        }
        List<Long> courseIds = courses.stream().map(Course::getId).toList();
        return submissionRepository.findByAssignmentCourseIdIn(courseIds).size();
    }

    private long coursePendingSubmissionCount(List<Course> courses) {
        if (courses.isEmpty()) {
            return 0;
        }
        List<Long> courseIds = courses.stream().map(Course::getId).toList();
        return submissionRepository.countByAssignmentCourseIdInAndStatus(courseIds, SubmissionStatus.SUBMITTED)
                + submissionRepository.countByAssignmentCourseIdInAndStatus(courseIds, SubmissionStatus.LATE);
    }

    private List<ChartPointDTO> buildAttendanceTrend(List<Attendance> records) {
        if (records == null || records.isEmpty()) {
            return List.of();
        }

        Map<String, List<Attendance>> groupedByDate = new LinkedHashMap<>();
        records.stream()
                .filter(a -> a.getDate() != null)
                .sorted(Comparator.comparing(Attendance::getDate))
                .forEach(attendance -> groupedByDate
                        .computeIfAbsent(attendance.getDate().format(CHART_DATE_FORMATTER), key -> new ArrayList<>())
                        .add(attendance));

        return groupedByDate.entrySet().stream()
                .map(entry -> ChartPointDTO.builder()
                        .label(entry.getKey())
                        .value(calculateAttendancePercentage(entry.getValue()))
                        .secondaryValue(entry.getValue().size())
                        .build())
                .toList();
    }

    private List<ChartPointDTO> buildGradeDistribution(List<Grade> grades) {
        Map<String, Long> distribution = new LinkedHashMap<>();
        distribution.put("A", 0L);
        distribution.put("B", 0L);
        distribution.put("C", 0L);
        distribution.put("D", 0L);
        distribution.put("F", 0L);

        if (grades != null) {
            for (Grade grade : grades) {
                String letter = grade.getGrade();
                if (letter == null || letter.isBlank()) {
                    letter = gradeLetter(grade.getMarks());
                }
                distribution.computeIfPresent(letter, (key, value) -> value + 1);
            }
        }

        return distribution.entrySet().stream()
                .map(entry -> chartPoint(entry.getKey(), entry.getValue()))
                .toList();
    }

    private List<ChartPointDTO> buildAssignmentProgress(long totalAssignments, long totalSubmissions, long pendingAssignments, long pendingGrading) {
        List<ChartPointDTO> progress = new ArrayList<>();
        progress.add(chartPoint("Assignments", totalAssignments));
        progress.add(chartPoint("Submissions", totalSubmissions));
        if (pendingAssignments > 0) {
            progress.add(chartPoint("Pending", pendingAssignments));
        }
        if (pendingGrading > 0) {
            progress.add(chartPoint("To grade", pendingGrading));
        }
        return progress;
    }

    private ChartPointDTO chartPoint(String label, double value) {
        return ChartPointDTO.builder()
                .label(label)
                .value(value)
                .secondaryValue(0)
                .build();
    }

    private String gradeLetter(Double marks) {
        if (marks == null) {
            return "F";
        }
        if (marks >= 85) {
            return "A";
        }
        if (marks >= 75) {
            return "B";
        }
        if (marks >= 65) {
            return "C";
        }
        if (marks >= 50) {
            return "D";
        }
        return "F";
    }

    private double calculateAttendancePercentage(List<Attendance> records) {
        if (records == null || records.isEmpty()) {
            return 0.0;
        }
        long attended = records.stream()
                .filter(a -> a.getStatus() == AttendanceStatus.PRESENT || a.getStatus() == AttendanceStatus.LATE)
                .count();
        return round((attended * 100.0) / records.size());
    }

    private double calculateAverageMarks(List<Grade> grades) {
        if (grades == null || grades.isEmpty()) {
            return 0.0;
        }
        double average = grades.stream()
                .filter(g -> g.getMarks() != null)
                .mapToDouble(Grade::getMarks)
                .average()
                .orElse(0.0);
        return round(average);
    }

    private long calculateHighRiskStudents(List<Student> students) {
        return students.stream().filter(this::isHighRisk).count();
    }

    private boolean isHighRisk(Student student) {
        List<Attendance> attendance = attendanceRepository.findByStudentId(student.getId());
        List<Grade> grades = gradeRepository.findByStudentId(student.getId());
        long pendingAssignments = countPendingAssignmentsForStudent(student);

        boolean lowAttendance = !attendance.isEmpty() && calculateAttendancePercentage(attendance) < 75;
        boolean lowMarks = !grades.isEmpty() && calculateAverageMarks(grades) < 50;
        boolean missingWork = pendingAssignments > 0;
        return lowAttendance || lowMarks || missingWork;
    }

    private double round(double value) {
        return Math.round(value * 100.0) / 100.0;
    }
}
