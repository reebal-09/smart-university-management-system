import API from './axios';

export const createEnrollment = (data) => API.post('/enrollments', data);
export const getMyEnrollments = () => API.get('/enrollments/me');
export const getEnrollmentsByStudent = (id) => API.get(`/enrollments/student/${id}`);
export const getEnrollmentsByCourse = (id) => API.get(`/enrollments/course/${id}`);
