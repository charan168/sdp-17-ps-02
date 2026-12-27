import { useEffect } from 'react';
import Header from './components/header/Header';
import Sidebar from './components/sidebar/Sidebar';
import Signin from './components/registration/Signin';
import Signup from './components/registration/Signup';
import { BrowserRouter, Route, Routes, Navigate } from 'react-router-dom';
import Home from './pages/home/Home';
import TaskManager from './pages/taskmanagement/TaskManager';
import Dashboard from './pages/dashboard/Dashboard';
import { useSelector, useDispatch } from 'react-redux';
import { ToastContainer } from 'react-toastify';
import { io } from 'socket.io-client';
import { getAllTasks, loadProjects } from './redux/taskSlice';
export default function App() {
	const user = useSelector((s) => s.auth.currentUser);
	const { active, error, loading } = useSelector((s) => s.task);
	const dispatch = useDispatch();
	useEffect(() => {
		if (user) dispatch(loadProjects(true));
		const sync = (e) => {
			if (e.key === 'auth') window.location.reload();
		};
		window.addEventListener('storage', sync);
		return () => window.removeEventListener('storage', sync);
	}, [user, dispatch]);
	useEffect(() => {
		if (!user) return;
		const socket = io(import.meta.env.VITE_API_URL || window.location.origin, {
			auth: { token: user.token },
		});
		socket.on('tasks', (id) => {
			if (id === active) dispatch(getAllTasks());
		});
		socket.on('projects', () => dispatch(loadProjects()));
		socket.io.on('reconnect', () => dispatch(loadProjects()));
		return () => {
			socket.io.off('reconnect');
			socket.disconnect();
		};
	}, [user, active, dispatch]);
	return (
		<BrowserRouter>
			<Header />
			<div className="app__main">
				{user && <Sidebar />}
				<main className="app__content">
					<ToastContainer position="bottom-right" autoClose={2600} />
					{user ? (
						loading ? (
							<div className="skeleton" role="status">
								Loading workspace…
							</div>
						) : error ? (
							<div className="board">
								{error}
								<button onClick={() => dispatch(loadProjects())}>Retry</button>
							</div>
						) : (
							<Routes key={active}>
								<Route path="/taskmanager" element={<TaskManager />} />
								{['dashboard', 'calendar', 'timeline'].map((path) => (
									<Route key={path} path={'/' + path} element={<Dashboard key={path} />} />
								))}
								<Route path="*" element={<Navigate to="/taskmanager" replace />} />
							</Routes>
						)
					) : (
						<Routes>
							<Route path="/" element={<Home />} />
							<Route path="/signin" element={<Signin />} />
							<Route path="/signup" element={<Signup />} />
							<Route path="*" element={<Navigate to="/signin" replace />} />
						</Routes>
					)}
				</main>
			</div>
		</BrowserRouter>
	);
}
