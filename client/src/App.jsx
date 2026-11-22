import Header from './components/header/Header';
import Sidebar from './components/sidebar/Sidebar';
import Signin from './components/registration/Signin';
import Signup from './components/registration/Signup';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';

import Home from './pages/home/Home';
import TaskManager from './pages/taskmanagement/TaskManager';
import Dashboard from './pages/dashboard/Dashboard';
import RequireAuth from './utils/RequireAuth';
import { useSelector } from 'react-redux';
import { ToastContainer } from 'react-toastify';

function App() {
	const currentUser = useSelector((state) => state.auth.currentUser);

	return (
		<div className='app'>
			<Router>
				<Header />
				<div className='app__main'>
					{currentUser?.token && <Sidebar />}
					<main className='app__content'>
						<ToastContainer position='top-right' autoClose={3000} />
						<Routes>
							<Route path='/' element={<Home />} />
							<Route
								path='/signin'
								element={!currentUser ? <Signin /> : <Dashboard />}
							/>
							<Route
								path='/signup'
								element={!currentUser ? <Signup /> : <Dashboard />}
							/>
							<Route
								path='/taskmanager'
								element={
									<RequireAuth>
										<TaskManager />
									</RequireAuth>
								}
							/>
							<Route
								path='/dashboard'
								element={
									<RequireAuth>
										<Dashboard />
									</RequireAuth>
								}
							/>
						</Routes>
					</main>
				</div>
			</Router>
		</div>
	);
}

export default App;