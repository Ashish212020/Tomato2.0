import axios from 'axios';

// Create a configured Axios instance
const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL ? `${import.meta.env.VITE_API_URL}/api` : 'http://localhost:5000/api',
});

// Add a request interceptor to automatically attach the token
api.interceptors.request.use(
    (config) => {
        // You can get the token directly from local storage here if needed, 
        // but if it's passed via headers in components, it will merge anyway.
        // It's cleaner to let Redux handle token parsing and passing or just read storage:
        const userInfo = localStorage.getItem('userInfo') 
            ? JSON.parse(localStorage.getItem('userInfo')) 
            : null;

        if (userInfo && userInfo.token) {
            config.headers.Authorization = `Bearer ${userInfo.token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

export default api;
