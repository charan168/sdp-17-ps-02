import Timeline from './Timeline';
import { FiChevronLeft, FiChevronRight, FiCalendar } from 'react-icons/fi';
import Details from '../../components/taskmanager/Details';
import { useState } from 'react';
import { useSelector } from 'react-redux';
import { Link, useLocation } from 'react-router-dom';
import { currentProject } from '../../redux/taskSlice';
import { statuses, priorities, dateKey, overdue, fmt } from '../../board';
export default function Dashboard() {
	const tasks = useSelector((s) => s.task.AllTasks),
		project = useSelector(currentProject);
	const [filter, set] = useState(''),
		[day, select] = useState(() => new Date());
	const { pathname } = useLocation();
	const calendar = pathname === '/calendar',
		analytics = pathname === '/dashboard';
	const now = new Date(),
		month = new Date(day.getFullYear(), day.getMonth(), 1);
	const selected = dateKey(day);
	const create = '?create=backlog&due=' + selected;
	const go = (n) => select(new Date(day.getFullYear(), day.getMonth() + n, 1));
	const days = new Date(day.getFullYear(), day.getMonth() + 1, 0).getDate();
	const grouped = new Map();
	for (const task of tasks) {
		const key = task.due || '';
		if (!grouped.has(key)) grouped.set(key, []);
		grouped.get(key).push(task);
	}
	const agenda = grouped.get(selected) || [];
	const fullDate = (d) =>
		d.toLocaleDateString('en-US', {
			weekday: 'long',
			month: 'short',
			day: 'numeric',
			year: 'numeric',
		});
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
				<Link
					className="btn btn--primary"
					to={calendar ? create : analytics ? '/taskmanager?create=backlog' : '?create=backlog'}
				>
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
			{!calendar && !analytics ? (
				<Timeline />
			) : calendar ? (
				<div className="planner">
					<Details />
					<section className="month-panel">
						<div className="row">
							<h2>{month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</h2>
							<span className="spacer" />
							<button onClick={() => select(now)}>Today</button>
							<button aria-label="Previous month" onClick={() => go(-1)}>
								<FiChevronLeft />
							</button>
							<button aria-label="Next month" onClick={() => go(1)}>
								<FiChevronRight />
							</button>
						</div>
						<div className="month-grid">
							{['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
								<span key={d}>{d}</span>
							))}
							{Array.from({ length: Math.ceil((month.getDay() + days) / 7) * 7 }, (_, i) => {
								const date = new Date(day.getFullYear(), day.getMonth(), i - month.getDay() + 1);
								const key = dateKey(date),
									due = grouped.get(key) || [];
								return (
									<button
										key={key}
										className={date.getMonth() !== day.getMonth() ? 'outside' : ''}
										aria-current={key === dateKey(now) ? 'date' : undefined}
										aria-pressed={selected === key}
										aria-label={fullDate(date) + ', ' + due.length + ' tasks'}
										onClick={() => select(date)}
									>
										<strong>{date.getDate()}</strong>
										<span className="marks">
											{due.slice(0, 3).map((t) => (
												<i
													key={t._id}
													style={{ background: statuses.find((s) => s.key === t.status)?.color }}
												/>
											))}
											{due.length > 3 && '+'}
										</span>
									</button>
								);
							})}
						</div>
						<div className="legend">
							{statuses.map((s) => (
								<span key={s.key}>
									<i style={{ background: s.color }} />
									{s.label}
								</span>
							))}
						</div>
					</section>
					<section className="agenda">
						<h3>
							<FiCalendar /> {fullDate(day)}
						</h3>
						{agenda.length ? (
							agenda.map((t) => (
								<Link key={t._id} to={'?edit=' + t._id}>
									<strong>{t.task}</strong>
									<p className={overdue(t) ? 'late' : ''}>
										{statuses.find((s) => s.key === t.status)?.label} · {t.priority} priority{' '}
										{overdue(t) && '· Overdue'}
									</p>
								</Link>
							))
						) : (
							<p>No tasks due. Select a date to plan your work.</p>
						)}
						<Link className="add-day" to={create}>
							+ Add task for {fmt(selected)}
						</Link>
						{grouped.has('') && (
							<details>
								<summary>Unscheduled ({grouped.get('').length})</summary>
								{grouped.get('').map(link)}
							</details>
						)}
					</section>
				</div>
			) : (
				<>
					<div className="row">
						<h2>{filter ? 'Filtered tasks' : 'All tasks'}</h2>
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
