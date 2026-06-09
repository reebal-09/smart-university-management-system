package com.university.universitymanagement.repository;

import com.university.universitymanagement.entity.AssignmentSubmission;
import com.university.universitymanagement.entity.SubmissionStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface AssignmentSubmissionRepository extends JpaRepository<AssignmentSubmission, Long> {
    List<AssignmentSubmission> findByAssignmentId(Long assignmentId);
    List<AssignmentSubmission> findByStudentId(Long studentId);
    List<AssignmentSubmission> findByAssignmentCourseId(Long courseId);
    List<AssignmentSubmission> findByAssignmentCourseIdIn(Collection<Long> courseIds);
    Optional<AssignmentSubmission> findByAssignmentIdAndStudentId(Long assignmentId, Long studentId);
    boolean existsByAssignmentIdAndStudentId(Long assignmentId, Long studentId);
    long countByStatus(SubmissionStatus status);
    long countByAssignmentCourseIdInAndStatus(Collection<Long> courseIds, SubmissionStatus status);
}
