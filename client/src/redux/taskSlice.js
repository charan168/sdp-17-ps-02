import { createSlice } from '@reduxjs/toolkit';
import { toast } from 'react-toastify';
import api from '../api';

const initialState = {
	AllTasks: [],
	projects: [],
	active: '',
	loading: true,
	error: '',
	request: 0,
};
const slice = createSlice({
	name: 'task',
	initialState,
	reducers: {
		projects(state, { payload }) {
			state.projects = payload;
		},
		select(state, { payload }) {
			state.active = payload;
			state.AllTasks = [];
			state.loading = true;
			state.error = '';
			state.request++;
		},
		begin(state) {
			state.request++;
		},
		loaded(state, { payload }) {
			if (state.request === payload.request) {
				state.AllTasks = payload.tasks;
				state.error = payload.error;
				state.loading = false;
			}
		},
	},
	extraReducers: (builder) =>
		builder.addCase('auth/logoutSuccess', (state) => ({
			...initialState,
			request: state.request + 1,
		})),
});
export default slice.reducer;
const message = (e) => e.response?.data?.message || 'Unable to reach the server';
export const getAllTasks = () => async (dispatch, get) => {
	dispatch(slice.actions.begin());
	const { active, request } = get().task;
	try {
		const { data } = await api.get('/task/tasks', { params: { project: active } });
		dispatch(slice.actions.loaded({ request, tasks: data, error: '' }));
	} catch (e) {
		dispatch(slice.actions.loaded({ request, tasks: [], error: message(e) }));
	}
};
export const selectProject = (id) => (dispatch, get) => {
	localStorage.setItem('project:' + get().auth.currentUser.id, id);
	dispatch(slice.actions.select(id));
	return dispatch(getAllTasks());
};
export const loadProjects =
	(restore = false) =>
	async (dispatch, get) => {
		const user = get().auth.currentUser;
		if (!user) return;
		try {
			const { data } = await api.get('/task/projects');
			if (get().auth.currentUser !== user) return;
			dispatch(slice.actions.projects(data));
			const id = restore ? localStorage.getItem('project:' + user.id) : get().task.active;
			if (restore || (id && !data.some((p) => p._id === id)))
				await dispatch(selectProject(data.some((p) => p._id === id) ? id : ''));
			else await dispatch(getAllTasks());
		} catch (e) {
			toast.error(message(e));
			if (get().auth.currentUser === user) dispatch(getAllTasks());
		}
	};
export const createProject = (name) => async (dispatch, get) => {
	try {
		const { data } = await api.post('/task/projects', { name });
		dispatch(slice.actions.projects([...get().task.projects, data]));
		await dispatch(selectProject(data._id));
		return true;
	} catch (e) {
		toast.error(message(e));
		return false;
	}
};
export const changeTask = (method, path, data) => async (dispatch, get) => {
	const { active } = get().task;
	try {
		await api({ method, url: '/task/' + path, data, params: { project: active } });
		if (active === get().task.active) await dispatch(getAllTasks());
		return true;
	} catch (e) {
		toast.error(message(e));
		if (e.response?.status === 409) dispatch(getAllTasks());
		return false;
	}
};
export const moveTask = (id, status) => changeTask('put', id, { status });
export const currentProject = (s) => s.task.projects.find((p) => p._id === s.task.active);
