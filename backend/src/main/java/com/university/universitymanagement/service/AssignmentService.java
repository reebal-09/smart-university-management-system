package com.university.universitymanagement.service;

import com.university.universitymanagement.dto.AssignmentDTO;
import com.university.universitymanagement.dto.AssignmentSubmissionDTO;
import com.university.universitymanagement.entity.*;
import com.university.universitymanagement.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class AssignmentService {

    private final AssignmentRepository assignmentRepository;
    private final AssignmentSubmissionRepository submissionRepository;
    private final CourseRepository courseRepository;
    private final FacultyRepository facultyRepository;
    private final StudentRepository studentRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final FileStorageService fileStorageService;
    private final EmailNotificationService emailNotificationService;
    private final AuditLogService auditLogService;

    @Transactional
    public AssignmentDTO create(Long courseId,
                                String title,
                                String description,
                                LocalDate dueDate,
                                MultipartFile file,
                                String actorEmail,
                                boolean admin) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Course not found"));

        Faculty creator = null;
        if (!admin) {
            creator = facultyRepository.findByUserEmail(actorEmail)
                    .orElseThrow(() -> new RuntimeException("Faculty profile not found"));
            assertFacultyOwnsCourse(course, actorEmail);
        } else if (course.getFaculty() != null) {
            creator = course.getFaculty();
        }

        Assignment assignment = Assignment.builder()
                .course(course)
                .title(title)
                .description(description)
                .dueDate(dueDate)
                .fileUrl(fileStorageService.store(file))
                .originalFileName(file != null && !file.isEmpty() ? file.getOriginalFilename() : null)
                .createdBy(creator)
                .createdAt(LocalDateTime.now())
                .build();

        Assignment savedAssignment = assignmentRepository.save(assignment);
        auditLogService.record("CREATE", "Assignment", savedAssignment.getId(), "Assignment created for course " + course.getCourseName() + ": " + title);
        notifyEnrolledStudentsAboutAssignment(savedAssignment);
        log.info("Assignment created: courseId={}, title={}, actor={}", courseId, title, actorEmail);
        return mapAssignment(savedAssignment, null);
    }

    public List<AssignmentDTO> getAssignmentsForActor(String email, Role role) {
        if (role == Role.ADMIN) {
            return assignmentRepository.findAll().stream()
                    .map(a -> mapAssignment(a, null))
                    .collect(Collectors.toList());
        }

        if (role == Role.FACULTY) {
            Faculty faculty = facultyRepository.findByUserEmail(email)
                    .orElseThrow(() -> new RuntimeException("Faculty profile not found"));
            List<Long> courseIds = courseRepository.findByFacultyId(faculty.getId()).stream()
                    .map(Course::getId)
                    .collect(Collectors.toList());
            if (courseIds.isEmpty()) return List.of();
            return assignmentRepository.findByCourseIdIn(courseIds).stream()
                    .map(a -> mapAssignment(a, null))
                    .collect(Collectors.toList());
        }

        Student student = studentRepository.findByUserEmail(email)
                .orElseThrow(() -> new RuntimeException("Student profile not found"));
        List<Long> courseIds = enrollmentRepository.findByStudentId(student.getId()).stream()
                .map(e -> e.getCourse().getId())
                .collect(Collectors.toList());
        if (courseIds.isEmpty()) return List.of();
        return assignmentRepository.findByCourseIdIn(courseIds).stream()
                .map(a -> mapAssignment(a, student))
                .collect(Collectors.toList());
    }

    public List<AssignmentDTO> getByCourseForActor(Long courseId, String email, Role role) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Course not found"));
        if (role == Role.FACULTY) {
            assertFacultyOwnsCourse(course, email);
        }
        if (role == Role.STUDENT) {
            Student student = studentRepository.findByUserEmail(email)
                    .orElseThrow(() -> new RuntimeException("Student profile not found"));
            if (!enrollmentRepository.existsByStudentIdAndCourseId(student.getId(), courseId)) {
                throw new RuntimeException("You are not enrolled in this course");
            }
            return assignmentRepository.findByCourseId(courseId).stream()
                    .map(a -> mapAssignment(a, student))
                    .collect(Collectors.toList());
        }
        return assignmentRepository.findByCourseId(courseId).stream()
                .map(a -> mapAssignment(a, null))
                .collect(Collectors.toList());
    }

    @Transactional
    public AssignmentSubmissionDTO submit(Long assignmentId, MultipartFile file, String studentEmail) {
        Student student = studentRepository.findByUserEmail(studentEmail)
                .orElseThrow(() -> new RuntimeException("Student profile not found"));
        Assignment assignment = assignmentRepository.findById(assignmentId)
                .orElseThrow(() -> new RuntimeException("Assignment not found"));

        Long courseId = assignment.getCourse().getId();
        if (!enrollmentRepository.existsByStudentIdAndCourseId(student.getId(), courseId)) {
            throw new RuntimeException("You are not enrolled in this assignment's course");
        }
        if (file == null || file.isEmpty()) {
            throw new RuntimeException("Submission file is required");
        }

        AssignmentSubmission submission = submissionRepository
                .findByAssignmentIdAndStudentId(assignmentId, student.getId())
                .orElse(AssignmentSubmission.builder()
                        .assignment(assignment)
                        .student(student)
                        .build());

        submission.setFileUrl(fileStorageService.store(file));
        submission.setOriginalFileName(file.getOriginalFilename());
        submission.setSubmittedAt(LocalDateTime.now());
        submission.setStatus(resolveSubmissionStatus(assignment));
        submission.setMarks(null);
        submission.setFeedback(null);

        AssignmentSubmission savedSubmission = submissionRepository.save(submission);
        auditLogService.record("UPSERT", "AssignmentSubmission", savedSubmission.getId(), "Submission uploaded by " + student.getEmail() + " for " + assignment.getTitle());
        notifyCourseFacultyAboutSubmission(savedSubmission);
        log.info("Assignment submitted: assignmentId={}, studentId={}", assignmentId, student.getId());
        return mapSubmission(savedSubmission);
    }

    public List<AssignmentSubmissionDTO> getSubmissionsForAssignment(Long assignmentId, String actorEmail, Role role) {
        Assignment assignment = assignmentRepository.findById(assignmentId)
                .orElseThrow(() -> new RuntimeException("Assignment not found"));
        if (role == Role.FACULTY) {
            assertFacultyOwnsCourse(assignment.getCourse(), actorEmail);
        }
        if (role == Role.STUDENT) {
            Student student = studentRepository.findByUserEmail(actorEmail)
                    .orElseThrow(() -> new RuntimeException("Student profile not found"));
            return submissionRepository.findByAssignmentIdAndStudentId(assignmentId, student.getId())
                    .stream()
                    .map(this::mapSubmission)
                    .collect(Collectors.toList());
        }
        return submissionRepository.findByAssignmentId(assignmentId).stream()
                .map(this::mapSubmission)
                .collect(Collectors.toList());
    }

    public List<AssignmentSubmissionDTO> getMySubmissions(String studentEmail) {
        Student student = studentRepository.findByUserEmail(studentEmail)
                .orElseThrow(() -> new RuntimeException("Student profile not found"));
        return submissionRepository.findByStudentId(student.getId()).stream()
                .map(this::mapSubmission)
                .collect(Collectors.toList());
    }

    public List<AssignmentSubmissionDTO> getAllVisibleSubmissions(String email, Role role) {
        if (role == Role.ADMIN) {
            return submissionRepository.findAll().stream()
                    .map(this::mapSubmission)
                    .collect(Collectors.toList());
        }
        if (role == Role.FACULTY) {
            Faculty faculty = facultyRepository.findByUserEmail(email)
                    .orElseThrow(() -> new RuntimeException("Faculty profile not found"));
            List<Long> courseIds = courseRepository.findByFacultyId(faculty.getId()).stream()
                    .map(Course::getId)
                    .collect(Collectors.toList());
            if (courseIds.isEmpty()) return List.of();
            return submissionRepository.findByAssignmentCourseIdIn(courseIds).stream()
                    .map(this::mapSubmission)
                    .collect(Collectors.toList());
        }
        return getMySubmissions(email);
    }

    @Transactional
    public AssignmentSubmissionDTO gradeSubmission(Long submissionId,
                                                   Double marks,
                                                   String feedback,
                                                   String actorEmail,
                                                   boolean admin) {
        AssignmentSubmission submission = submissionRepository.findById(submissionId)
                .orElseThrow(() -> new RuntimeException("Submission not found"));
        if (!admin) {
            assertFacultyOwnsCourse(submission.getAssignment().getCourse(), actorEmail);
        }
        if (marks == null || marks < 0 || marks > 100) {
            throw new RuntimeException("Marks must be between 0 and 100");
        }
        submission.setMarks(marks);
        submission.setFeedback(feedback);
        submission.setStatus(SubmissionStatus.GRADED);
        AssignmentSubmission savedSubmission = submissionRepository.save(submission);
        auditLogService.record("GRADE", "AssignmentSubmission", savedSubmission.getId(), "Submission graded with marks " + marks);
        emailNotificationService.sendNotification(
                savedSubmission.getStudent().getEmail(),
                "Assignment Graded: " + savedSubmission.getAssignment().getTitle(),
                "Hello " + savedSubmission.getStudent().getFirstName() + ",\n\nYour submission for " + savedSubmission.getAssignment().getTitle() + " has been graded.\nMarks: " + marks + (feedback != null ? "\nFeedback: " + feedback : "")
        );
        log.info("Submission graded: submissionId={}, marks={}, actor={}", submissionId, marks, actorEmail);
        return mapSubmission(savedSubmission);
    }

    public long countPendingAssignmentsForStudent(Student student) {
        List<Long> courseIds = enrollmentRepository.findByStudentId(student.getId()).stream()
                .map(e -> e.getCourse().getId())
                .collect(Collectors.toList());
        if (courseIds.isEmpty()) return 0;
        List<Assignment> assignments = assignmentRepository.findByCourseIdIn(courseIds);
        Set<Long> submitted = submissionRepository.findByStudentId(student.getId()).stream()
                .map(s -> s.getAssignment().getId())
                .collect(Collectors.toCollection(HashSet::new));
        return assignments.stream().filter(a -> !submitted.contains(a.getId())).count();
    }

    private void notifyEnrolledStudentsAboutAssignment(Assignment assignment) {
        enrollmentRepository.findByCourseId(assignment.getCourse().getId())
                .forEach(enrollment -> emailNotificationService.sendNotification(
                        enrollment.getStudent().getEmail(),
                        "New Assignment: " + assignment.getTitle(),
                        "Hello " + enrollment.getStudent().getFirstName() + ",\n\nA new assignment has been posted for " + assignment.getCourse().getCourseName() + ".\nTitle: " + assignment.getTitle() + (assignment.getDueDate() != null ? "\nDue Date: " + assignment.getDueDate() : "")
                ));
    }

    private void notifyCourseFacultyAboutSubmission(AssignmentSubmission submission) {
        Course course = submission.getAssignment().getCourse();
        if (course.getFaculty() != null) {
            emailNotificationService.sendNotification(
                    course.getFaculty().getEmail(),
                    "Assignment Submission Received",
                    submission.getStudent().getFirstName() + " " + submission.getStudent().getLastName() + " submitted " + submission.getAssignment().getTitle() + " for " + course.getCourseName() + "."
            );
        }
    }

    private SubmissionStatus resolveSubmissionStatus(Assignment assignment) {
        if (assignment.getDueDate() != null && LocalDate.now().isAfter(assignment.getDueDate())) {
            return SubmissionStatus.LATE;
        }
        return SubmissionStatus.SUBMITTED;
    }

    private void assertFacultyOwnsCourse(Course course, String actorEmail) {
        if (course.getFaculty() == null
                || course.getFaculty().getUser() == null
                || !actorEmail.equals(course.getFaculty().getUser().getEmail())) {
            throw new RuntimeException("You are not assigned to this course");
        }
    }

    private AssignmentDTO mapAssignment(Assignment assignment, Student currentStudent) {
        AssignmentDTO dto = new AssignmentDTO();
        dto.setId(assignment.getId());
        dto.setCourseId(assignment.getCourse().getId());
        dto.setCourseName(assignment.getCourse().getCourseName());
        dto.setTitle(assignment.getTitle());
        dto.setDescription(assignment.getDescription());
        dto.setDueDate(assignment.getDueDate());
        dto.setFileUrl(assignment.getFileUrl());
        dto.setOriginalFileName(assignment.getOriginalFileName());
        dto.setCreatedAt(assignment.getCreatedAt());
        if (assignment.getCreatedBy() != null) {
            dto.setCreatedById(assignment.getCreatedBy().getId());
            dto.setCreatedByName(assignment.getCreatedBy().getFirstName() + " " + assignment.getCreatedBy().getLastName());
        }
        if (currentStudent != null) {
            submissionRepository.findByAssignmentIdAndStudentId(assignment.getId(), currentStudent.getId())
                    .ifPresent(submission -> {
                        dto.setSubmittedByCurrentStudent(true);
                        dto.setMySubmissionId(submission.getId());
                        dto.setMySubmissionStatus(submission.getStatus().name());
                    });
        }
        return dto;
    }

    private AssignmentSubmissionDTO mapSubmission(AssignmentSubmission submission) {
        AssignmentSubmissionDTO dto = new AssignmentSubmissionDTO();
        dto.setId(submission.getId());
        dto.setAssignmentId(submission.getAssignment().getId());
        dto.setAssignmentTitle(submission.getAssignment().getTitle());
        dto.setCourseId(submission.getAssignment().getCourse().getId());
        dto.setCourseName(submission.getAssignment().getCourse().getCourseName());
        dto.setStudentId(submission.getStudent().getId());
        dto.setStudentName(submission.getStudent().getFirstName() + " " + submission.getStudent().getLastName());
        dto.setFileUrl(submission.getFileUrl());
        dto.setOriginalFileName(submission.getOriginalFileName());
        dto.setSubmittedAt(submission.getSubmittedAt());
        dto.setStatus(submission.getStatus() == null ? null : submission.getStatus().name());
        dto.setMarks(submission.getMarks());
        dto.setFeedback(submission.getFeedback());
        return dto;
    }
}
