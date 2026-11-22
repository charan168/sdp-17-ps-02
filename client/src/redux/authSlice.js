import { createSlice } from '@reduxjs/toolkit';
import api from '../api';
import { toast } from 'react-toastify';

const loadUser = () => {
	try {
		const raw = localStorage.getItem('auth');
		return raw ? JSON.parse(raw) : null;
	} catch {
		return null;
	}
};

const initialState = {
	isLoading: false,
	currentUser: loadUser(),
	error: null,
};

export const authSlice = createSlice({
	name: 'auth',
	initialState,
	reducers: {
		authLoading: (state) => {
			state.isLoading = true;
			state.error = null;
		},
		loginSuccess: (state, action) => {
			state.currentUser = action.payload;
			state.isLoading = false;
			state.error = null;
		},
		registerDone: (state) => {
			state.isLoading = false;
			state.error = null;
		},
		logoutSuccess: (state) => {
			state.currentUser = null;
			state.isLoading = false;
			state.error = null;
		},
		authFailure: (state, action) => {
			state.error = action.payload;
			state.isLoading = false;
		},
	},
});

export const { authLoading, loginSuccess, registerDone, logoutSuccess, authFailure } =
	authSlice.actions;

export default authSlice.reducer;

export const signin = (credentials) => async (dispatch) => {
	dispatch(authLoading());
	try {
		const { data } = await api.post('/auth/signin', credentials);
		localStorage.setItem('auth', JSON.stringify(data));
		dispatch(loginSuccess(data));
		toast.success('Logged in successfully');
		return data;
	} catch (error) {
		const message = error.response?.data?.message || 'Login failed';
		dispatch(authFailure(message));
		toast.error(message);
		throw error;
	}
};

export const register = (user) => async (dispatch) => {
	dispatch(authLoading());
	try {
		const { data } = await api.post('/auth/register', user);
		dispatch(registerDone());
		toast.success('Registration successful — please sign in');
		return data;
	} catch (error) {
		const message = error.response?.data?.message || 'Registration failed';
		dispatch(authFailure(message));
		toast.error(message);
		throw error;
	}
};

export const logout = () => (dispatch) => {
	localStorage.removeItem('auth');
	dispatch(logoutSuccess());
	toast.info('Signed out');
};
