import { createSlice } from '@reduxjs/toolkit';
import api from '../api';
import { toast } from 'react-toastify';

const initialState = {
	TaskData: null,
	AllTasks: [],
	isLoading: false,
	error: null,
};

export const taskSlice = createSlice({
	name: 'Task',
	initialState,
	reducers: {
		taskAdded: (state, action) => {
			state.AllTasks = [action.payload, ...state.AllTasks];
		},
		tasksLoaded: (state, action) => {
			state.AllTasks = action.payload;
		},
		taskUpdated: (state, action) => {
			state.AllTasks = state.AllTasks.map((t) =>
				t._id === action.payload._id ? action.payload : t
			);
		},
		taskRemoved: (state, action) => {
			state.AllTasks = state.AllTasks.filter((t) => t._id !== action.payload);
		},
		taskLoading: (state) => {
			state.isLoading = true;
		},
		taskLoaded: (state) => {
			state.isLoading = false;
		},
		taskError: (state, action) => {
			state.error = action.payload;
		},
	},
});

export const {
	taskAdded,
	tasksLoaded,
	taskUpdated,
	taskRemoved,
	taskLoading,
	taskLoaded,
	taskError,
} = taskSlice.actions;

export default taskSlice.reducer;

export const addTask = (task) => async (dispatch) => {
	try {
		const { data } = await api.post('/task/add', { task });
		dispatch(taskAdded(data));
		toast.success('Task added');
		return data;
	} catch (error) {
		toast.error(error.response?.data?.message || 'Failed to add task');
		throw error;
	}
};

export const getAllTasks = () => async (dispatch) => {
	dispatch(taskLoading());
	try {
		const { data } = await api.get('/task/tasks');
		dispatch(tasksLoaded(data));
	} catch (error) {
		const message = error.response?.data?.message || 'Failed to load tasks';
		dispatch(taskError(message));
		toast.error(message);
	} finally {
		dispatch(taskLoaded());
	}
};

export const moveTask = (id, status) => async (dispatch) => {
	try {
		const { data } = await api.put(`/task/${id}`, { status });
		dispatch(taskUpdated(data));
	} catch (error) {
		toast.error(error.response?.data?.message || 'Failed to move task');
	}
};

export const editTask = (id, task) => async (dispatch) => {
	try {
		const { data } = await api.put(`/task/edit/${id}`, { task });
		dispatch(taskUpdated(data));
		toast.success('Task updated');
		return data;
	} catch (error) {
		toast.error(error.response?.data?.message || 'Failed to update task');
		throw error;
	}
};

export const deleteItem = (id) => async (dispatch) => {
	try {
		await api.delete(`/task/${id}`);
		dispatch(taskRemoved(id));
		toast.success('Task deleted');
	} catch (error) {
		toast.error(error.response?.data?.message || 'Failed to delete task');
	}
};
