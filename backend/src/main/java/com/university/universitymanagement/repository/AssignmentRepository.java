package com.university.universitymanagement.repository;

import com.university.universitymanagement.entity.Assignment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;

public interface AssignmentRepository extends JpaRepository<Assignment, Long> {
    List<Assignment> findByCourseId(Long courseId);
    List<Assignment> findByCourseIdIn(Collection<Long> courseIds);
    List<Assignment> findByCreatedById(Long facultyId);
}