package com.university.universitymanagement.controller;

import com.university.universitymanagement.dto.AuditLogDTO;
import com.university.universitymanagement.service.AuditLogService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/audit-logs")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class AuditLogController {

    private final AuditLogService auditLogService;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<AuditLogDTO>> getRecentLogs() {
        return ResponseEntity.ok(auditLogService.getRecentLogs());
    }

    @GetMapping("/entity/{entityName}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<AuditLogDTO>> getByEntity(@PathVariable String entityName) {
        return ResponseEntity.ok(auditLogService.getByEntity(entityName));
    }

    @GetMapping("/actor/{actorEmail}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<AuditLogDTO>> getByActor(@PathVariable String actorEmail) {
        return ResponseEntity.ok(auditLogService.getByActor(actorEmail));
    }
}
