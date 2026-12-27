import { useRef, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import { FiPlus } from 'react-icons/fi';
import { moveTask, currentProject } from '../../redux/taskSlice';
import TaskCard from '../../components/taskmanager/TaskCard';
import Team from '../../components/Team';
import Details from '../../components/taskmanager/Details';
import { statuses as STATUSES, issueKey, priorities, overdue } from '../../board';
const TaskManager = () => {
	const dispatch = useDispatch();
	const { AllTasks } = useSelector((s) => s.task);
	const project = useSelector(currentProject);
	const [params, setParams] = useSearchParams();
	const [search, setSearch] = useState('');
	const [priority, filter] = useState('');
	const [late, toggle] = useState(false);
	const [overColumn, setOverColumn] = useState(null);
	const tasksFor = (status) =>
		AllTasks.filter(
			(t) =>
				t.status === status &&
				(!late || overdue(t)) &&
				(!priority || priority === t.priority) &&
				[issueKey(t), t.task, t.label, t.description]
					.join(' ')
					.toLowerCase()
					.includes(search.trim().toLowerCase()),
		);
	const gesture = useRef(null);

	const startMove = (event, item) => {
		const card = event.currentTarget;
		if (event.target.closest('a')) event.preventDefault();
		const bounds = card.getBoundingClientRect();
		card.setPointerCapture(event.pointerId);
		gesture.current = {
			card,
			item,
			title: event.target.closest('a'),
			pointer: event.pointerId,
			x: event.clientX,
			y: event.clientY,
			bounds,
		};
	};

	const columnAt = (event) =>
		document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-column]')?.dataset
			.column;

	// Keep the pointer captured while distant columns scroll into reach.
	const scrollEdges = (drag) => {
		if (gesture.current !== drag) return;
		if (!drag.card.isConnected) {
			drag.preview.remove();
			gesture.current = null;
			setOverColumn(null);
			return;
		}
		const { clientX: x, clientY: y } = drag;
		const columns = drag.card.closest('.board__columns');
		const rect = columns.getBoundingClientRect();
		const dx = x > rect.right - 32 ? 10 : x < rect.left + 32 ? -10 : 0;
		const dy = y > window.innerHeight - 58 ? 12 : y < 105 ? -12 : 0;
		if (dx) columns.scrollLeft += dx;
		if (dy) window.scrollBy(0, dy);
		if (dx || dy) setOverColumn(columnAt(drag));
		requestAnimationFrame(() => scrollEdges(drag));
	};
	const trackMove = (event) => {
		const drag = gesture.current;
		if (!drag || drag.pointer !== event.pointerId) return;
		const dx = event.clientX - drag.x;
		const dy = event.clientY - drag.y;
		if (!drag.preview) {
			if (Math.hypot(dx, dy) < 5) return;
			const preview = drag.card.cloneNode(true);
			preview.inert = true;
			preview.classList.add('drag-preview');
			preview.style.width = drag.bounds.width + 'px';
			document.body.append(preview);
			drag.preview = preview;
			drag.card.classList.add('dragging');
			requestAnimationFrame(() => scrollEdges(drag));
		}
		drag.clientX = event.clientX;
		drag.clientY = event.clientY;
		drag.preview.style.transform = `translate(${drag.bounds.left + dx}px, ${drag.bounds.top + dy}px) rotate(2deg)`;
		setOverColumn(columnAt(event));
	};

	const finishMove = (event) => {
		const drag = gesture.current;
		if (!drag || drag.pointer !== event.pointerId) return;
		gesture.current = null;
		drag.preview?.remove();
		drag.card.classList.remove('dragging');
		setOverColumn(null);
		if (event.type !== 'pointerup') return;
		if (!drag.preview) {
			if (drag.title) setParams({ edit: drag.item._id });
			return;
		}
		const status = columnAt(event);
		if (status && status !== drag.item.status) dispatch(moveTask(drag.item._id, status));
	};

	useEffect(
		() => () => {
			gesture.current?.preview?.remove();
			gesture.current = null;
		},
		[],
	);

	return (
		<div className="board">
			<p className="board__subtitle">Projects &nbsp; / &nbsp; {project?.name || 'Personal'}</p>
			<div className="board__header">
				<h1 className="board__title">{project?.name || 'Personal'} board</h1>
				<div className="spacer" />
				{project && <Team />}
				<button className="btn btn--primary" onClick={() => setParams({ create: 'backlog' })}>
					<FiPlus /> Create task
				</button>
			</div>
			<div className="filters row">
				<input
					type="search"
					className="board-search"
					aria-label="Search board"
					placeholder="Search board"
					value={search}
					onChange={(e) => setSearch(e.target.value)}
				/>
				<select
					aria-label="Priority filter"
					value={priority}
					onChange={(e) => filter(e.target.value)}
				>
					<option value="">All priorities</option>
					{priorities.map((v) => (
						<option key={v}>{v}</option>
					))}
				</select>
				<button aria-pressed={late} onClick={() => toggle(!late)}>
					Overdue
				</button>
				{(late || priority || search) && (
					<button
						onClick={() => {
							toggle(false);
							filter('');
							setSearch('');
						}}
					>
						Clear
					</button>
				)}
			</div>
			<Details key={params.toString()} />
			<div
				className="board__columns"
				onPointerMove={trackMove}
				onPointerUp={finishMove}
				onPointerCancel={finishMove}
				onLostPointerCapture={finishMove}
			>
				{STATUSES.map((s) => {
					const tasks = tasksFor(s.key);
					return (
						<section
							key={s.key}
							className={`column column--${s.key}${overColumn === s.key ? ' column--over' : ''}`}
							data-column={s.key}
						>
							<header className="column__header">
								<span className="column__dot" style={{ backgroundColor: s.color }} />
								<span className="column__title">{s.label}</span>
								<span className="column__count">{tasks.length}</span>
							</header>
							<div className="column__body">
								{tasks.map((t) => (
									<TaskCard
										key={t._id}
										item={t}
										open={() => setParams({ edit: t._id })}

										onMoveStart={startMove}
									/>
								))}
								{tasks.length === 0 && (
									<div className="column__empty">
										{search || priority || late ? 'No matches' : 'Drop tasks here'}
									</div>
								)}
								<button className="btn btn--ghost" onClick={() => setParams({ create: s.key })}>
									<FiPlus /> Create task
								</button>
							</div>
						</section>
					);
				})}
			</div>
		</div>
	);
};

export default TaskManager;
