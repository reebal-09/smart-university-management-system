package com.university.universitymanagement.repository;

import com.university.universitymanagement.entity.Faculty;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface FacultyRepository extends JpaRepository<Faculty, Long> {
    Optional<Faculty> findByEmail(String email);
    Optional<Faculty> findByFacultyId(String facultyId);
    Optional<Faculty> findByUserEmail(String email);
}
