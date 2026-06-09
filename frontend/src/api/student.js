import API from './axios';

export const getAllStudents = () => API.get('/student');
export const getMyStudentProfile = () => API.get('/student/me');
export const getStudentById = (id) => API.get(`/student/${id}`);
export const createStudent = (data) => API.post('/student', data);
export const updateStudent = (id, data) => API.put(`/student/${id}`, data);
export const deleteStudent = (id) => API.delete(`/student/${id}`);
