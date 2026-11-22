import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FiPlus } from 'react-icons/fi';
import Sidebar from '../../components/sidebar/Sidebar';
import { getAllTasks } from '../../redux/taskSlice';

const Dashboard = () => {
	const dispatch = useDispatch();
	const { AllTasks } = useSelector((state) => state.task);

	useEffect(() => {
		dispatch(getAllTasks());
	}, [dispatch]);

	const counts = {
		backlog: AllTasks.filter((t) => t.status === 'backlog').length,
		todo: AllTasks.filter((t) => t.status === 'todo').length,
		doing: AllTasks.filter((t) => t.status === 'doing').length,
		done: AllTasks.filter((t) => t.status === 'done').length,
	};
	const total = AllTasks.length;
	const pct = total ? Math.round((counts.done / total) * 100) : 0;

	return (
		<>
			<Sidebar />
			<main className='dashboard'>
				<h1 className='dashboard__title'>Dashboard</h1>
				<p className='dashboard__subtitle'>
					A high-level view of your project progress
				</p>

				<div className='stats-grid'>
					<div className='stat-card stat-card--todo'>
						<span className='stat-card__value'>{counts.todo}</span>
						<span className='stat-card__label'>To Do</span>
					</div>
					<div className='stat-card stat-card--doing'>
						<span className='stat-card__value'>{counts.doing}</span>
						<span className='stat-card__label'>In Progress</span>
					</div>
					<div className='stat-card stat-card--done'>
						<span className='stat-card__value'>{counts.done}</span>
						<span className='stat-card__label'>Done</span>
					</div>
					<div className='stat-card stat-card--total'>
						<span className='stat-card__value'>{total}</span>
						<span className='stat-card__label'>Total Tasks</span>
					</div>
				</div>

				<div className='progress-panel'>
					<div className='progress-panel__head'>
						<span>Completion</span>
						<span className='progress-panel__pct'>{pct}% done</span>
					</div>
					<div className='progress-track'>
						<div className='progress-fill' style={{ width: `${pct}%` }} />
					</div>
				</div>

				<Link to='/taskmanager' className='btn btn--primary'>
					<FiPlus />
					Create a task
				</Link>
			</main>
		</>
	);
};

export default Dashboard;
