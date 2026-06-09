import API from './axios';

export const getAiPerformanceReports = () => API.get('/ai/performance/reports');
export const getHighRiskReports = () => API.get('/ai/performance/high-risk');
export const getMyAiPerformance = () => API.get('/ai/performance/me');
export const getStudentAiPerformance = (studentId) => API.get(`/ai/performance/student/${studentId}`);
