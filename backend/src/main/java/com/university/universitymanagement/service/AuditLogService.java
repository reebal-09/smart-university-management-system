package com.university.universitymanagement.service;

import com.university.universitymanagement.dto.AuditLogDTO;
import com.university.universitymanagement.entity.AuditLog;
import com.university.universitymanagement.repository.AuditLogRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuditLogService {

    private final AuditLogRepository auditLogRepository;

    @Value("${app.audit.enabled:true}")
    private boolean auditEnabled;

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void record(String action, String entityName, Long entityId, String details) {
        if (!auditEnabled) return;
        try {
            AuditLog logEntry = AuditLog.builder()
                    .action(action)
                    .entityName(entityName)
                    .entityId(entityId)
                    .details(details)
                    .actorEmail(resolveActorEmail())
                    .actorRole(resolveActorRole())
                    .build();
            auditLogRepository.save(logEntry);
        } catch (Exception ex) {
            log.warn("Audit log skipped for action={} entity={} id={}: {}", action, entityName, entityId, ex.getMessage());
        }
    }

    public List<AuditLogDTO> getRecentLogs() {
        return auditLogRepository.findTop100ByOrderByTimestampDesc()
                .stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    public List<AuditLogDTO> getByEntity(String entityName) {
        return auditLogRepository.findByEntityNameOrderByTimestampDesc(entityName)
                .stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    public List<AuditLogDTO> getByActor(String actorEmail) {
        return auditLogRepository.findByActorEmailOrderByTimestampDesc(actorEmail)
                .stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    private String resolveActorEmail() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || authentication.getName() == null) {
            return "system";
        }
        return authentication.getName();
    }

    private String resolveActorRole() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null) return "SYSTEM";
        return authentication.getAuthorities().stream()
                .map(a -> a.getAuthority().replace("ROLE_", ""))
                .findFirst()
                .orElse("SYSTEM");
    }

    private AuditLogDTO mapToDTO(AuditLog logEntry) {
        AuditLogDTO dto = new AuditLogDTO();
        dto.setId(logEntry.getId());
        dto.setAction(logEntry.getAction());
        dto.setEntityName(logEntry.getEntityName());
        dto.setEntityId(logEntry.getEntityId());
        dto.setDetails(logEntry.getDetails());
        dto.setActorEmail(logEntry.getActorEmail());
        dto.setActorRole(logEntry.getActorRole());
        dto.setTimestamp(logEntry.getTimestamp());
        return dto;
    }
}
