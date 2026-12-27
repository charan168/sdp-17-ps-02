import { useState } from 'react';
import { useSelector } from 'react-redux';
import { Link, useLocation } from 'react-router-dom';
import { currentProject } from '../../redux/taskSlice';
import { statuses, priorities, dateKey, overdue, fmt } from '../../board';
export default function Dashboard() {
	const tasks = useSelector((s) => s.task.AllTasks),
		project = useSelector(currentProject);
	const [filter, set] = useState(''),
		[offset, shift] = useState(0);
	const { pathname } = useLocation();
	const calendar = pathname === '/calendar',
		analytics = pathname === '/dashboard';
	const now = new Date(),
		month = new Date(now.getFullYear(), now.getMonth() + offset, 1);
	const total = tasks.length,
		done = tasks.filter((t) => t.status === 'done').length;
	const pct = total ? Math.round((done / total) * 100) : 0;
	const match = (t, key) =>
		!key || key === t.priority || key === t.status || (key === 'late' && overdue(t));
	const list = tasks
		.filter((t) => match(t, filter))
		.sort((a, b) => (a.due || 'z').localeCompare(b.due || 'z'));
	const link = (t) => (
		<Link className="event" key={t._id} to={'/taskmanager?edit=' + t._id}>
			{t.task}
		</Link>
	);
	return (
		<div className="dashboard">
			<p>{project?.name || 'Personal'} / Planning</p>
			<div className="board__header">
				<h1>{analytics ? 'Analytics' : calendar ? 'Calendar' : 'Timeline'}</h1>
				<Link className="btn btn--primary" to="/taskmanager?create=backlog">
					+ Create task
				</Link>
			</div>
			{analytics && (
				<>
					<div className="stats-grid">
						{[
							['Total tasks', total, ''],
							['In progress', tasks.filter((t) => t.status === 'doing').length, 'doing'],
							['Overdue', tasks.filter(overdue).length, 'late'],
							['Completed', done, 'done'],
						].map(([name, count, key]) => (
							<button key={name} className="stat-card" onClick={() => set(key)}>
								<span className="stat-card__label">{name}</span>
								<span className="stat-card__value">{count}</span>
							</button>
						))}
					</div>
					<div className="progress-panel">
						<div className="progress-panel__head">
							<strong>Project completion</strong>
							<strong>{pct}%</strong>
						</div>
						<div className="progress-track">
							<div className="progress-fill" style={{ width: pct + '%' }} />
						</div>
					</div>
					<div className="pair charts">
						{[statuses, priorities.map((key) => ({ key, label: key }))].map((group, i) => (
							<div className="progress-panel" key={i}>
								<h3>{i ? 'Priority' : 'Status'}</h3>
								{group.map(({ key, label, color }) => {
									const count = tasks.filter((t) => match(t, key)).length;
									return (
										<button
											className="bar"
											key={key}
											aria-pressed={key === filter}
											onClick={() => set(key === filter ? '' : key)}
										>
											{label}
											<span className="progress-track">
												<span
													className="progress-fill"
													style={{
														display: 'block',
														background: color || 'var(--accent)',
														width: (100 * count) / (total || 1) + '%',
													}}
												/>
											</span>
											{count}
										</button>
									);
								})}
							</div>
						))}
					</div>
				</>
			)}
			{calendar ? (
				<>
					<div className="row">
						<button onClick={() => shift(offset - 1)}>Previous</button>
						<strong>
							{month.toLocaleDateString(undefined, { year: 'numeric', month: 'long' })}
						</strong>
						<button onClick={() => shift(offset + 1)}>Next</button>
					</div>
					<div className="calendar">
						{['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
							<strong key={d}>{d}</strong>
						))}
						{Array.from(
							{ length: new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate() },
							(_, i) => {
								const key = dateKey(new Date(month.getFullYear(), month.getMonth(), i + 1));
								return (
									<div
										style={{ gridColumnStart: i ? undefined : month.getDay() + 1 }}
										className={dateKey(now) === key ? 'today' : ''}
										key={key}
									>
										{i + 1}
										{tasks.filter((t) => t.due === key).map(link)}
									</div>
								);
							},
						)}
					</div>
					<p>{tasks.filter((t) => !t.due).length} without a due date</p>
				</>
			) : (
				<>
					<div className="row">
						<h2>{filter ? 'Filtered tasks' : analytics ? 'All tasks' : 'By deadline'}</h2>
						{filter && <button onClick={() => set('')}>Clear filter</button>}
					</div>
					{!list.length && <p>No tasks to show.</p>}
					{list.map((t) => (
						<div className="timeline" key={t._id}>
							<span className={overdue(t) ? 'late' : ''}>{t.due ? fmt(t.due) : 'No date'}</span>
							{link(t)}
							<small>{statuses.find((s) => s.key === t.status)?.label}</small>
						</div>
					))}
				</>
			)}
		</div>
	);
}
