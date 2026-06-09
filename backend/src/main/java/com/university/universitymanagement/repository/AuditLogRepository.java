package com.university.universitymanagement.repository;

import com.university.universitymanagement.entity.AuditLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {
    List<AuditLog> findTop100ByOrderByTimestampDesc();
    List<AuditLog> findByEntityNameOrderByTimestampDesc(String entityName);
    List<AuditLog> findByActorEmailOrderByTimestampDesc(String actorEmail);
}
