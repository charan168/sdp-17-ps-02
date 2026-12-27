import { initials } from '../board';
import { useRef, useState } from 'react';
import { FiUsers, FiX } from 'react-icons/fi';
import { useSelector, useDispatch } from 'react-redux';
import { currentProject, loadProjects } from '../redux/taskSlice';
import api from '../api';
export default function Team() {
	const project = useSelector(currentProject),
		user = useSelector((s) => s.auth.currentUser);
	const modal = useRef(),
		dispatch = useDispatch();
	const [info, set] = useState('');
	async function add(e) {
		e.preventDefault();
		const form = e.currentTarget;
		try {
			await api.post('/task/projects/' + project._id + '/members', { email: form.email.value });
			await dispatch(loadProjects());
			form.reset();
			set('Member added');
		} catch (err) {
			set(err.response?.data?.message || 'Unable to add member');
		}
	}
	return (
		<>
			<button onClick={() => modal.current.showModal()}>
				<FiUsers />
				Team · {project.members.length + 1}
			</button>
			<dialog ref={modal}>
				<div className="stack">
					<div className="row">
						<h2>Project team</h2>
						<div className="spacer" />
						<button title="Close" onClick={() => modal.current.close()}>
							<FiX />
						</button>
					</div>
					{[project.owner, ...project.members].map((u) => (
						<div className="row" key={u._id}>
							<span className="avatar">{initials(u.username)}</span>
							{u.username}
							<div className="spacer" />
							<small>{u._id === project.owner._id ? 'Owner' : 'Editor'}</small>
						</div>
					))}
					{user.demo && <p>Use a regular account to add members.</p>}
					{!user.demo && user.id === project.owner._id && (
						<form className="stack" onSubmit={add}>
							<p>Registered members can view, edit and delete tasks in this project.</p>
							<label>
								Member email
								<input name="email" type="email" required />
							</label>
							<button className="btn--primary">Add member</button>
							<p role="status">{info}</p>
						</form>
					)}
				</div>
			</dialog>
		</>
	);
}
