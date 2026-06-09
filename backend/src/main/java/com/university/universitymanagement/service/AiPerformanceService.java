package com.university.universitymanagement.service;

import com.university.universitymanagement.dto.AiPerformanceReportDTO;
import com.university.universitymanagement.dto.AiPerformanceSummaryDTO;
import com.university.universitymanagement.dto.ChartPointDTO;
import com.university.universitymanagement.entity.Assignment;
import com.university.universitymanagement.entity.AssignmentSubmission;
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

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AiPerformanceService {

    private final StudentRepository studentRepository;
    private final FacultyRepository facultyRepository;
    private final CourseRepository courseRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final AttendanceRepository attendanceRepository;
    private final GradeRepository gradeRepository;
    private final AssignmentRepository assignmentRepository;
    private final AssignmentSubmissionRepository submissionRepository;

    public AiPerformanceSummaryDTO getPerformanceSummary(String email, Role role) {
        List<AiPerformanceReportDTO> reports = getVisibleReports(email, role);
        return buildSummary(role, reports);
    }

    public AiPerformanceSummaryDTO getHighRiskSummary(String email, Role role) {
        List<AiPerformanceReportDTO> reports = getVisibleReports(email, role).stream()
                .filter(report -> "HIGH".equalsIgnoreCase(report.getRiskLevel()))
                .toList();
        return buildSummary(role, reports);
    }

    public AiPerformanceSummaryDTO getStudentSummary(Long studentId, String email, Role role) {
        Student requestedStudent = studentRepository.findById(studentId)
                .orElseThrow(() -> new RuntimeException("Student not found"));

        if (role == Role.STUDENT) {
            Student currentStudent = studentRepository.findByUserEmail(email)
                    .orElseThrow(() -> new RuntimeException("Student profile not found"));
            if (!currentStudent.getId().equals(requestedStudent.getId())) {
                throw new RuntimeException("Students can only view their own AI performance report");
            }
        }

        if (role == Role.FACULTY) {
            Faculty faculty = facultyRepository.findByUserEmail(email)
                    .orElseThrow(() -> new RuntimeException("Faculty profile not found"));
            List<Long> facultyCourseIds = courseRepository.findByFacultyId(faculty.getId()).stream()
                    .map(Course::getId)
                    .toList();
            boolean teachesStudent = enrollmentRepository.findByStudentId(requestedStudent.getId()).stream()
                    .map(enrollment -> enrollment.getCourse().getId())
                    .anyMatch(facultyCourseIds::contains);
            if (!teachesStudent) {
                throw new RuntimeException("Faculty can only view AI reports for students in assigned courses");
            }
        }

        List<AiPerformanceReportDTO> reports = enrollmentRepository.findByStudentId(requestedStudent.getId()).stream()
                .filter(enrollment -> role != Role.FACULTY || isFacultyCourse(email, enrollment.getCourse()))
                .map(this::buildReport)
                .toList();
        return buildSummary(role, reports);
    }

    private List<AiPerformanceReportDTO> getVisibleReports(String email, Role role) {
        if (role == Role.ADMIN) {
            return enrollmentRepository.findAll().stream()
                    .map(this::buildReport)
                    .toList();
        }

        if (role == Role.FACULTY) {
            Faculty faculty = facultyRepository.findByUserEmail(email)
                    .orElseThrow(() -> new RuntimeException("Faculty profile not found"));
            List<Long> courseIds = courseRepository.findByFacultyId(faculty.getId()).stream()
                    .map(Course::getId)
                    .toList();
            if (courseIds.isEmpty()) {
                return List.of();
            }
            List<AiPerformanceReportDTO> reports = new ArrayList<>();
            for (Long courseId : courseIds) {
                enrollmentRepository.findByCourseId(courseId).stream()
                        .map(this::buildReport)
                        .forEach(reports::add);
            }
            return reports;
        }

        Student student = studentRepository.findByUserEmail(email)
                .orElseThrow(() -> new RuntimeException("Student profile not found"));
        return enrollmentRepository.findByStudentId(student.getId()).stream()
                .map(this::buildReport)
                .toList();
    }

    private boolean isFacultyCourse(String email, Course course) {
        Faculty faculty = facultyRepository.findByUserEmail(email)
                .orElseThrow(() -> new RuntimeException("Faculty profile not found"));
        return course.getFaculty() != null && course.getFaculty().getId().equals(faculty.getId());
    }

    private AiPerformanceReportDTO buildReport(Enrollment enrollment) {
        Student student = enrollment.getStudent();
        Course course = enrollment.getCourse();

        List<Attendance> attendanceRecords = attendanceRepository.findByStudentIdAndCourseId(student.getId(), course.getId());
        List<Grade> grades = gradeRepository.findByStudentIdAndCourseId(student.getId(), course.getId())
                .map(grade -> List.of(grade))
                .orElseGet(List::of);
        List<Assignment> assignments = assignmentRepository.findByCourseId(course.getId());
        List<AssignmentSubmission> studentSubmissions = submissionRepository.findByStudentId(student.getId()).stream()
                .filter(submission -> submission.getAssignment() != null)
                .filter(submission -> submission.getAssignment().getCourse() != null)
                .filter(submission -> submission.getAssignment().getCourse().getId().equals(course.getId()))
                .toList();

        double attendancePercentage = calculateAttendancePercentage(attendanceRecords);
        double averageMarks = calculateAverageMarks(grades);
        long submittedAssignments = studentSubmissions.size();
        long totalAssignments = assignments.size();
        long pendingAssignments = Math.max(0, totalAssignments - submittedAssignments);
        long lateSubmissions = studentSubmissions.stream()
                .filter(submission -> submission.getStatus() == SubmissionStatus.LATE)
                .count();
        long gradedSubmissions = studentSubmissions.stream()
                .filter(submission -> submission.getStatus() == SubmissionStatus.GRADED)
                .count();

        RiskResult risk = calculateRisk(attendancePercentage, attendanceRecords.size(), averageMarks, grades.size(),
                totalAssignments, pendingAssignments, lateSubmissions);

        return AiPerformanceReportDTO.builder()
                .studentId(student.getId())
                .studentName(fullName(student.getFirstName(), student.getLastName()))
                .studentEmail(student.getEmail())
                .studentRollNo(student.getStudentId())
                .courseId(course.getId())
                .courseCode(course.getCourseCode())
                .courseName(course.getCourseName())
                .facultyName(course.getFaculty() == null ? "Unassigned" : fullName(course.getFaculty().getFirstName(), course.getFaculty().getLastName()))
                .attendancePercentage(attendancePercentage)
                .attendanceRecords(attendanceRecords.size())
                .averageMarks(averageMarks)
                .gradeRecords(grades.size())
                .totalAssignments(totalAssignments)
                .submittedAssignments(submittedAssignments)
                .pendingAssignments(pendingAssignments)
                .lateSubmissions(lateSubmissions)
                .gradedSubmissions(gradedSubmissions)
                .riskScore(risk.score())
                .riskLevel(risk.level())
                .reasons(risk.reasons())
                .recommendation(buildRecommendation(risk.level(), risk.reasons()))
                .build();
    }

    private RiskResult calculateRisk(
            double attendancePercentage,
            long attendanceRecords,
            double averageMarks,
            long gradeRecords,
            long totalAssignments,
            long pendingAssignments,
            long lateSubmissions
    ) {
        int score = 0;
        List<String> reasons = new ArrayList<>();

        if (attendanceRecords == 0) {
            score += 5;
            reasons.add("No attendance records are available yet.");
        } else if (attendancePercentage < 60) {
            score += 40;
            reasons.add("Attendance is critically low at " + attendancePercentage + "%.");
        } else if (attendancePercentage < 75) {
            score += 30;
            reasons.add("Attendance is below the 75% safe threshold.");
        } else if (attendancePercentage < 85) {
            score += 10;
            reasons.add("Attendance is acceptable but can still improve.");
        }

        if (gradeRecords == 0) {
            score += 5;
            reasons.add("No grade records are available yet.");
        } else if (averageMarks < 50) {
            score += 35;
            reasons.add("Average marks are below passing range.");
        } else if (averageMarks < 65) {
            score += 20;
            reasons.add("Average marks are weak and need improvement.");
        } else if (averageMarks < 75) {
            score += 10;
            reasons.add("Average marks are moderate.");
        }

        if (totalAssignments > 0 && pendingAssignments > 0) {
            int assignmentRisk = (int) Math.min(30, pendingAssignments * 10);
            score += assignmentRisk;
            reasons.add(pendingAssignments + " assignment(s) are still pending.");
        }

        if (lateSubmissions > 0) {
            int lateRisk = (int) Math.min(15, lateSubmissions * 5);
            score += lateRisk;
            reasons.add(lateSubmissions + " submission(s) were late.");
        }

        score = Math.min(100, score);
        String level;
        if (score >= 61) {
            level = "HIGH";
        } else if (score >= 31) {
            level = "MEDIUM";
        } else {
            level = "LOW";
        }

        if (reasons.isEmpty()) {
            reasons.add("Performance is currently stable.");
        }

        return new RiskResult(score, level, reasons);
    }

    private String buildRecommendation(String level, List<String> reasons) {
        if ("HIGH".equals(level)) {
            return "High risk: meet the faculty advisor, improve attendance immediately, and clear pending assignment work first.";
        }
        if ("MEDIUM".equals(level)) {
            return "Medium risk: monitor attendance and marks closely, then complete pending work before deadlines.";
        }
        if (reasons.stream().anyMatch(reason -> reason.toLowerCase().contains("no attendance") || reason.toLowerCase().contains("no grade"))) {
            return "Low risk for now, but more data is needed before making a confident prediction.";
        }
        return "Low risk: continue the current study pattern and maintain attendance above the safe threshold.";
    }

    private AiPerformanceSummaryDTO buildSummary(Role role, List<AiPerformanceReportDTO> reports) {
        long high = reports.stream().filter(report -> "HIGH".equals(report.getRiskLevel())).count();
        long medium = reports.stream().filter(report -> "MEDIUM".equals(report.getRiskLevel())).count();
        long low = reports.stream().filter(report -> "LOW".equals(report.getRiskLevel())).count();
        double averageRisk = reports.stream()
                .mapToInt(AiPerformanceReportDTO::getRiskScore)
                .average()
                .orElse(0.0);

        List<ChartPointDTO> riskDistribution = List.of(
                chartPoint("Low", low),
                chartPoint("Medium", medium),
                chartPoint("High", high)
        );

        List<ChartPointDTO> topRiskStudents = buildTopRiskStudents(reports);

        return AiPerformanceSummaryDTO.builder()
                .role(role.name())
                .generatedAt(LocalDateTime.now())
                .totalReports(reports.size())
                .highRiskCount(high)
                .mediumRiskCount(medium)
                .lowRiskCount(low)
                .averageRiskScore(round(averageRisk))
                .riskDistribution(riskDistribution)
                .topRiskStudents(topRiskStudents)
                .reports(reports.stream()
                        .sorted(Comparator.comparingInt(AiPerformanceReportDTO::getRiskScore).reversed())
                        .toList())
                .build();
    }

    private List<ChartPointDTO> buildTopRiskStudents(List<AiPerformanceReportDTO> reports) {
        Map<String, Integer> maxRiskByStudent = new LinkedHashMap<>();
        reports.stream()
                .sorted(Comparator.comparingInt(AiPerformanceReportDTO::getRiskScore).reversed())
                .forEach(report -> maxRiskByStudent.merge(report.getStudentName(), report.getRiskScore(), Math::max));

        return maxRiskByStudent.entrySet().stream()
                .sorted(Map.Entry.<String, Integer>comparingByValue().reversed())
                .limit(5)
                .map(entry -> chartPoint(entry.getKey(), entry.getValue()))
                .toList();
    }

    private ChartPointDTO chartPoint(String label, double value) {
        return ChartPointDTO.builder()
                .label(label)
                .value(value)
                .secondaryValue(0)
                .build();
    }

    private double calculateAttendancePercentage(List<Attendance> records) {
        if (records == null || records.isEmpty()) {
            return 0.0;
        }
        long attended = records.stream()
                .filter(record -> record.getStatus() == AttendanceStatus.PRESENT || record.getStatus() == AttendanceStatus.LATE)
                .count();
        return round((attended * 100.0) / records.size());
    }

    private double calculateAverageMarks(List<Grade> grades) {
        if (grades == null || grades.isEmpty()) {
            return 0.0;
        }
        return round(grades.stream()
                .filter(grade -> grade.getMarks() != null)
                .mapToDouble(Grade::getMarks)
                .average()
                .orElse(0.0));
    }

    private String fullName(String firstName, String lastName) {
        String first = firstName == null ? "" : firstName.trim();
        String last = lastName == null ? "" : lastName.trim();
        String fullName = (first + " " + last).trim();
        return fullName.isBlank() ? "Unknown" : fullName;
    }

    private double round(double value) {
        return Math.round(value * 100.0) / 100.0;
    }

    private record RiskResult(int score, String level, List<String> reasons) {
    }
}
