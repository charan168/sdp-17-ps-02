import { Link, Navigate } from 'react-router-dom';
import api from '../../api';
import { useState } from 'react';
import { toast } from 'react-toastify';
import { loginSuccess } from '../../redux/authSlice';
import { useSelector, useDispatch } from 'react-redux';
import { FiArrowRight, FiCheckCircle, FiCircle, FiClock } from 'react-icons/fi';
export default function Home() {
	const user = useSelector((s) => s.auth.currentUser);
	const dispatch = useDispatch();
	const [busy, setBusy] = useState(false);
	async function demo() {
		setBusy(true);
		try {
			const { data } = await api.post('/auth/demo');
			localStorage.setItem('auth', JSON.stringify(data));
			localStorage.setItem('project:' + data.id, data.project);
			dispatch(loginSuccess(data));
		} catch {
			setBusy(false);
			toast.error('Could not start demo');
		}
	}
	if (user) return <Navigate to="/taskmanager" replace />;
	return (
		<div className="home">
			<div>
				<small>FLOWPILOT &nbsp; / &nbsp; PROJECT MANAGEMENT</small>
				<h1>
					From first idea
					<br />
					to <em>launch day.</em>
				</h1>
				<p>
					Give every task an owner, a deadline and a clear next step. Plan your team’s work on one
					live board.
				</p>
				<div className="row">
					<Link className="btn btn--primary" to="/signup">
						Get started <FiArrowRight />
					</Link>
					<button disabled={busy} onClick={demo}>
						{busy ? 'Starting…' : 'Try live demo'}
					</button>
				</div>
				<p className="demo-note">Private demo boards expire after 24 hours.</p>
			</div>
			<div className="sample stack" aria-label="Example board">
				<div className="row">
					<img src="/pilot.svg" width="34" alt="" />
					<h2>Website launch</h2>
				</div>
				{[
					[FiCircle, 'To do', 'Review landing page copy', 'AM'],
					[FiClock, 'In progress', 'Build responsive navigation', 'JS'],
					[FiCheckCircle, 'Done', 'Approve the color palette', 'AK'],
				].map(([Icon, state, title, name]) => (
					<div className="task-card" key={state}>
						<small className="row">
							<Icon />
							{state}
						</small>
						<div className="row">
							<strong>{title}</strong>
							<span className="spacer" />
							<span className="avatar">{name}</span>
						</div>
					</div>
				))}
			</div>
		</div>
	);
}
