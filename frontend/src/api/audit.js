import API from './axios';

export const getAuditLogs = () => API.get('/audit-logs');
export const getAuditLogsByEntity = (entityName) => API.get(`/audit-logs/entity/${entityName}`);
export const getAuditLogsByActor = (actorEmail) => API.get(`/audit-logs/actor/${encodeURIComponent(actorEmail)}`);
