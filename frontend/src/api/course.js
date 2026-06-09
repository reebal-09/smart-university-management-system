import API from './axios';

export const getAllCourses = () => API.get('/courses');
export const getMyFacultyCourses = () => API.get('/courses/my-courses');
export const getCourseById = (id) => API.get(`/courses/${id}`);
export const createCourse = (data) => API.post('/courses', data);
export const updateCourse = (id, data) => API.put(`/courses/${id}`, data);
export const deleteCourse = (id) => API.delete(`/courses/${id}`);
