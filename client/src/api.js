import axios from 'axios';

// Base URL is empty in development so the Vite proxy forwards /auth and /task
// to the backend. Set VITE_API_URL for a deployed backend.
const api = axios.create({
	baseURL: import.meta.env.VITE_API_URL || '',
});

api.interceptors.request.use((config) => {
	const raw = localStorage.getItem('auth');
	if (raw) {
		try {
			const { token } = JSON.parse(raw);
			if (token) {
				config.headers.Authorization = `Bearer ${token}`;
			}
		} catch {
			// ignore malformed auth state
		}
	}
	return config;
});

api.interceptors.response.use(
	(response) => response,
	(error) => {
		if (error.response?.status === 401) {
			localStorage.removeItem('auth');
			window.location.replace('/signin');
		}
		return Promise.reject(error);
	},
);

export default api;
