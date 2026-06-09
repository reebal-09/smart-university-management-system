import API from './axios';

export const createAttendance = (data) => API.post('/attendance', data);
export const getMyAttendance = () => API.get('/attendance/me');
export const getAttendanceByStudent = (id) => API.get(`/attendance/student/${id}`);
export const getAttendanceByCourse = (id) => API.get(`/attendance/course/${id}`);
