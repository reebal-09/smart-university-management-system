package com.university.universitymanagement.dto;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class AuditLogDTO {
    private Long id;
    private String action;
    private String entityName;
    private Long entityId;
    private String details;
    private String actorEmail;
    private String actorRole;
    private LocalDateTime timestamp;
}
