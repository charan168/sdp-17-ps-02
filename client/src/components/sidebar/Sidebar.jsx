import { useSelector } from 'react-redux';
import { NavLink } from 'react-router-dom';
import { MdViewKanban, MdDashboard } from 'react-icons/md';

const Sidebar = () => {
	const { currentUser } = useSelector((state) => state.auth);
	const initials = (currentUser?.username || 'TM').slice(0, 2).toUpperCase();

	return (
		<aside className='sidebar'>
			<div className='sidebar__project'>
				<span className='project-avatar'>{initials}</span>
				<div>
					<div className='sidebar__project-name'>Task Manager</div>
					<div className='sidebar__project-type'>Software project</div>
				</div>
			</div>

			<div className='sidebar__section'>Planning</div>

			<NavLink
				to='/taskmanager'
				className={({ isActive }) => `sidebar__item${isActive ? ' active' : ''}`}
			>
				<MdViewKanban />
				Board
			</NavLink>
			<NavLink
				to='/dashboard'
				className={({ isActive }) => `sidebar__item${isActive ? ' active' : ''}`}
			>
				<MdDashboard />
				Dashboard
			</NavLink>
		</aside>
	);
};

export default Sidebar;
