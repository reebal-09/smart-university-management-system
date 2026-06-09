export const getToken = () => localStorage.getItem('token');
export const getRole = () => localStorage.getItem('role');
export const getEmail = () => localStorage.getItem('email');
export const getUserId = () => localStorage.getItem('userId');

export const setAuth = (token, role, email, userId) => {
    localStorage.setItem('token', token);
    localStorage.setItem('role', role);
    localStorage.setItem('email', email);
    if (userId) localStorage.setItem('userId', userId);
};

export const clearAuth = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('email');
    localStorage.removeItem('userId');
};

export const isAuthenticated = () => !!getToken();
export const isAdmin = () => getRole() === 'ADMIN';
export const isFaculty = () => getRole() === 'FACULTY';
export const isStudent = () => getRole() === 'STUDENT';
export const hasAnyRole = (...roles) => roles.includes(getRole());
