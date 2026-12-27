import { useState, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useSearchParams } from 'react-router-dom';
import { FiChevronLeft, FiChevronRight, FiCalendar, FiCheck } from 'react-icons/fi';
import Details from '../../components/taskmanager/Details';
import { statuses, dateKey, fmt } from '../../board';
import { changeTask } from '../../redux/taskSlice';
import './timeline.css';

// UTC day numbers keep each column one calendar day wide across daylight saving changes.
const dayNumber = (iso) => Date.parse(iso) / 86400000;
const iso = (n) => new Date(n * 86400000).toISOString().slice(0, 10);
const local = (n) => new Date(iso(n) + 'T12:00');
const label = (n) =>
	local(n).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
export default function Timeline() {
	const tasks = useSelector((s) => s.task.AllTasks);
	const dispatch = useDispatch(),
		[, navigate] = useSearchParams();
	const today = dayNumber(dateKey(new Date()));
	const scroll = useRef(null);
	const [focus, setFocus] = useState(today),
		[count, zoom] = useState(() => (window.innerWidth < 560 ? 7 : 14)),
		[filter, setFilter] = useState('');
	const [preview, paint] = useState(null),
		drag = useRef(null);
	const [saving, setSaving] = useState(false);
	const first = focus - Math.floor(count / 3),
		last = first + count - 1;
	const days = Array.from({ length: count }, (_, i) => first + i);
	const visible = tasks.filter((t) => !filter || filter === t.status);
	const scheduled = visible
		.filter((t) => t.due)
		.sort((a, b) => (a.start || a.due).localeCompare(b.start || b.due));
	const pending = visible.filter((t) => !t.due);
	function jump(day) {
		setFocus(day);
		const area = scroll.current;
		const track = area.querySelector('.g-track');
		area.scrollLeft = Math.max(
			0,
			(track.clientWidth * (Math.floor(count / 3) + 0.5)) / count -
				(area.clientWidth - area.querySelector('.g-label').clientWidth) / 2,
		);
	}
	function begin(e, task) {
		if (!e.isPrimary || e.button !== 0 || saving) return;
		const bar = e.currentTarget;
		bar.setPointerCapture(e.pointerId);
		drag.current = {
			task,
			x: e.clientX,
			unit: bar.parentElement.getBoundingClientRect().width / count,
			id: e.pointerId,
			resize: e.target.dataset.resize,
			delta: 0,
		};
	}
	function track(e) {
		const g = drag.current;
		if (!g || g.id !== e.pointerId) return;
		const t = g.task;
		const delta = Math.round((e.clientX - g.x) / g.unit);
		if (delta === g.delta) return;
		g.delta = delta;
		const start = dayNumber(t.start || t.due),
			end = dayNumber(t.due);
		g.next = {
			...t,
			start: g.resize ? iso(start) : t.start ? iso(start + delta) : '',
			due: iso(g.resize ? Math.max(start, end + delta) : end + delta),
		};
		paint(g.next);
	}
	async function finish(e) {
		const g = drag.current;
		if (!g || g.id !== e.pointerId) return;
		drag.current = null;
		if (e.type === 'pointerup' && g.delta) {
			const { task, start, due, _id, __v } = g.next;
			setSaving(true);
			await dispatch(changeTask('put', 'edit/' + _id, { task, start, due, version: __v }));
			setSaving(false);
		} else if (e.type === 'pointerup') navigate({ edit: g.task._id });
		paint(null);
	}
	return (
		<div className="gantt">
			<Details />
			<div className="g-controls">
				<button aria-label="Previous period" onClick={() => jump(focus - count)}>
					<FiChevronLeft />
				</button>
				<button onClick={() => jump(today)}>Today</button>
				<button aria-label="Next period" onClick={() => jump(focus + count)}>
					<FiChevronRight />
				</button>
				<strong>
					{label(first)} – {label(last)}
				</strong>
				<div className="spacer" />
				<select
					aria-label="Filter timeline"
					value={filter}
					onChange={(e) => setFilter(e.target.value)}
				>
					<option value="">All statuses</option>
					{statuses.map((s) => (
						<option key={s.key} value={s.key}>
							{s.label}
						</option>
					))}
				</select>
				<div className="g-switch">
					{[7, 14, 28].map((n) => (
						<button key={n} aria-pressed={count === n} onClick={() => zoom(n)}>
							{n / 7}w
						</button>
					))}
				</div>
			</div>
			<div className="g-panel">
				<div className="g-scroll" ref={scroll} key={count}>
					<div className="g-canvas" style={{ '--days': count }}>
						<div className="g-row g-head">
							<strong className="g-label">Tasks · {scheduled.length}</strong>
							<div className="g-track">
								{days.map((n) => (
									<button
										key={n}
										title={'Create task due ' + label(n)}
										aria-current={n === today ? 'date' : undefined}
										onClick={() => navigate({ create: 'backlog', due: iso(n) })}
									>
										<small>{local(n).toLocaleDateString('en-US', { weekday: 'short' })}</small>
										<b>{local(n).getDate()}</b>
									</button>
								))}
							</div>
						</div>
						{scheduled.map((item) => {
							const t = preview?._id === item._id ? preview : item;
							const a = dayNumber(t.start || t.due),
								b = dayNumber(t.due),
								status = statuses.find((s) => s.key === t.status);
							const left = Math.max(a, first),
								right = Math.min(b, last);
							const range = (t.start ? fmt(t.start) + ' – ' : '') + fmt(t.due);
							return (
								<div className="g-row" key={t._id} style={{ '--tone': status.color }}>
									<Link className="g-label" title={t.task} to={'?edit=' + t._id}>
										<b>{t.task}</b>
										<span>
											<i />
											{status.label} · {range}
										</span>
									</Link>
									<div className="g-track">
										{days.map((n) => (
											<div
												key={n}
												className={
													n === today ? 'g-now' : local(n).getDay() % 6 === 0 ? 'g-weekend' : ''
												}
											/>
										))}
										{right >= left ? (
											<button
												className="g-bar"
												title={t.task + ' · ' + range}
												aria-label={'Edit ' + t.task + ', ' + range}
												style={{
													left: ((left - first) * 100) / count + '%',
													width: ((right - left + 1) * 100) / count + '%',
												}}
												onPointerDown={(e) => begin(e, item)}
												onPointerMove={track}
												onPointerUp={finish}
												onLostPointerCapture={finish}
												onPointerCancel={finish}
												onClick={(e) => {
													if (e.detail === 0) navigate({ edit: item._id });
												}}
											>
												{t.status === 'done' && <FiCheck />}
												<span>{t.start ? b - a + 1 + 'd' : '◆'}</span>
												{b <= last && <i data-resize="yes" title="Drag to change deadline" />}
											</button>
										) : (
											<button
												className={'g-jump ' + (b < first ? 'before' : 'after')}
												onClick={() => jump(b)}
											>
												{b < first ? '← ' : ''}
												{fmt(t.due)}
												{a > last ? ' →' : ''}
											</button>
										)}
									</div>
								</div>
							);
						})}
					</div>
				</div>
				{!scheduled.length && (
					<div className="g-empty">
						<FiCalendar />
						<strong>
							{filter ? 'No scheduled tasks with this status' : 'No scheduled tasks yet'}
						</strong>
						<Link to={'?create=backlog&due=' + iso(focus)}>+ Schedule a task</Link>
					</div>
				)}
				<div className="legend">
					{statuses.map((s) => (
						<span key={s.key}>
							<i style={{ background: s.color }} />
							{s.label}
						</span>
					))}
				</div>
			</div>
			<p role="status">
				{saving
					? 'Saving schedule…'
					: preview
						? 'Due ' + label(dayNumber(preview.due))
						: 'Drag a bar to move it or its right edge to resize. Select a date to add a task.'}
			</p>
			{!!pending.length && (
				<details open>
					<summary>Unscheduled ({pending.length})</summary>
					{pending.map((t) => (
						<Link key={t._id} to={'?edit=' + t._id}>
							{t.task}
							<span>Set dates →</span>
						</Link>
					))}
				</details>
			)}
		</div>
	);
}
