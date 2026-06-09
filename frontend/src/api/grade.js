import API from './axios';

export const createGrade = (data) => API.post('/grades', data);
export const getMyGrades = () => API.get('/grades/me');
export const getGradesByStudent = (id) => API.get(`/grades/student/${id}`);
export const getGradesByCourse = (id) => API.get(`/grades/course/${id}`);
