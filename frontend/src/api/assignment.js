import API from './axios';

export const getAssignments = () => API.get('/assignments');
export const getAssignmentsByCourse = (courseId) => API.get(`/assignments/course/${courseId}`);

export const createAssignment = (formData) => API.post('/assignments', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
});

export const submitAssignment = (assignmentId, formData) => API.post(`/assignments/${assignmentId}/submit`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
});

export const getVisibleSubmissions = () => API.get('/assignments/submissions');
export const getSubmissionsForAssignment = (assignmentId) => API.get(`/assignments/${assignmentId}/submissions`);
export const gradeSubmission = (submissionId, marks, feedback) => API.post(`/assignments/submissions/${submissionId}/grade`, null, {
    params: { marks, feedback }
});
