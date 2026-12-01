import axios from 'axios';
import { registerErrorInterceptor } from './error.interceptor.js';

const http = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000',
    headers: {
        'Content-Type': 'application/json'
    }
});

// Adds the token of the signed in user to every request to our web services
http.interceptors.request.use((config) => {
    const token = sessionStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Sends the user back to the login when the session expires
registerErrorInterceptor(http);

export default http;
