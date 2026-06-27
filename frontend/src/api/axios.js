import axios from 'axios';

const API = axios.create({
    baseURL: 'http://localhost:8080/api',
});

API.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    const url = config.url || '';
    const isAuthRequest = url.includes('/auth/login') || url.includes('/auth/register');

    if (token && !isAuthRequest) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

export default API;
