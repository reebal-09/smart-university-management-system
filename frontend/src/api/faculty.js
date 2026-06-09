import API from './axios';

export const getAllFaculty = () => API.get('/faculty');
export const getMyFacultyProfile = () => API.get('/faculty/me');
export const getFacultyById = (id) => API.get(`/faculty/${id}`);
export const createFaculty = (data) => API.post('/faculty', data);
export const updateFaculty = (id, data) => API.put(`/faculty/${id}`, data);
export const deleteFaculty = (id) => API.delete(`/faculty/${id}`);
