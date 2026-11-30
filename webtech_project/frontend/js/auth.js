
const API_URL = 'https://campus-lost-and-found-portal-u36c.onrender.com/api';

function getToken() {
    return localStorage.getItem('token');
}

function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = 'login.html';
}
