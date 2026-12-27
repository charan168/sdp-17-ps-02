import { initials } from '../../board';
import { useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { NavLink, useNavigate } from 'react-router-dom';
import { FiBarChart2, FiCalendar, FiColumns, FiPlus, FiUser, FiLayers } from 'react-icons/fi';
import { createProject, selectProject } from '../../redux/taskSlice';

export default function Sidebar() {
	const { projects, active } = useSelector((s) => s.task);
	const user = useSelector((s) => s.auth.currentUser);
	const dispatch = useDispatch(),
		nav = useNavigate(),
		modal = useRef();
	function close() {
		if (matchMedia('(max-width:1000px)').matches) document.body.classList.remove('collapsed');
	}
	function board() {
		close();
		nav('/taskmanager');
	}
	return (
		<aside className="sidebar">
			<div className="sidebar__project">
				<span className="project-avatar">{initials(user.username)}</span>
				<div>
					{user.username}
					<div className="sidebar__project-type">{user.demo ? '24-hour demo' : 'Workspace'}</div>
				</div>
			</div>
			<div className="sidebar__section">Planning</div>
			{[
				['/taskmanager', FiColumns, 'Board'],
				['/dashboard', FiBarChart2, 'Analytics'],
				['/calendar', FiCalendar, 'Calendar'],
				['/timeline', FiLayers, 'Timeline'],
			].map(([url, Icon, name]) => (
				<NavLink key={url} onClick={close} className="sidebar__item" to={url}>
					<Icon />
					{name}
				</NavLink>
			))}
			<div className="sidebar__section">Projects</div>
			{[{ _id: '', name: 'Personal' }, ...projects].map((p) => (
				<button
					key={p._id}
					className={'sidebar__item ' + (p._id === active ? 'active' : '')}
					onClick={() => {
						dispatch(selectProject(p._id));
						board();
					}}
				>
					{p._id ? <span className="dot" /> : <FiUser />}
					{p.name}
				</button>
			))}
			<button className="sidebar__item" onClick={() => modal.current.showModal()}>
				<FiPlus />
				New project
			</button>
			<dialog ref={modal}>
				<form
					className="stack"
					onSubmit={async (e) => {
						e.preventDefault();
						const form = e.currentTarget;
						if (await dispatch(createProject(form.project.value))) {
							modal.current.close();
							form.reset();
							board();
						}
					}}
				>
					<h2>New project</h2>
					<label>
						Project name
						<input name="project" required maxLength={60} />
					</label>
					<div className="row">
						<button className="btn--primary">Create project</button>
						<button type="button" onClick={() => modal.current.close()}>
							Cancel
						</button>
					</div>
				</form>
			</dialog>
		</aside>
	);
}
