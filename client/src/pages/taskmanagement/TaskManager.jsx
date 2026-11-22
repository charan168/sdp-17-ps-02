import { useEffect, useState, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { FiPlus, FiX } from 'react-icons/fi';
import { getAllTasks, addTask, moveTask } from '../../redux/taskSlice';
import TaskCard from '../../components/taskmanager/TaskCard';

const STATUSES = [
	{ key: 'backlog', label: 'Backlog', color: '#6b778c' },
	{ key: 'todo', label: 'To Do', color: '#0052cc' },
	{ key: 'doing', label: 'In Progress', color: '#ff991f' },
	{ key: 'done', label: 'Done', color: '#00875a' },
];

const TaskManager = () => {
	const dispatch = useDispatch();
	const { AllTasks } = useSelector((state) => state.task);
	const [creating, setCreating] = useState(false);
	const [draft, setDraft] = useState('');
	const [overColumn, setOverColumn] = useState(null);

	useEffect(() => {
		dispatch(getAllTasks());
	}, [dispatch]);

	const orderMap = useMemo(() => {
		const map = {};
		AllTasks.forEach((t, i) => {
			map[t._id] = i + 1;
		});
		return map;
	}, [AllTasks]);

	const tasksFor = (status) => AllTasks.filter((t) => t.status === status);

	const submitCreate = (e) => {
		e.preventDefault();
		const trimmed = draft.trim();
		if (!trimmed) return;
		dispatch(addTask(trimmed));
		setDraft('');
		setCreating(false);
	};

	const handleDrop = (e, status) => {
		e.preventDefault();
		setOverColumn(null);
		const raw = e.dataTransfer.getData('text/plain');
		if (!raw) return;
		try {
			const { id, fromStatus } = JSON.parse(raw);
			if (fromStatus !== status) dispatch(moveTask(id, status));
		} catch {
			// ignore malformed drag payload
		}
	};

	return (
		<div className='board'>
			<div className='board__header'>
				<div>
					<h1 className='board__title'>Task Manager</h1>
					<p className='board__subtitle'>
						Drag cards between columns to update their status
					</p>
				</div>
				<div className='board__actions'>
					{creating ? (
						<form className='create-form' onSubmit={submitCreate}>
							<input
								autoFocus
								value={draft}
								onChange={(e) => setDraft(e.target.value)}
								placeholder='What needs to be done?'
							/>
							<button type='submit' className='btn btn--primary'>
								Add task
							</button>
							<button
								type='button'
								className='btn btn--ghost'
								onClick={() => {
									setCreating(false);
									setDraft('');
								}}
							>
								<FiX />
							</button>
						</form>
					) : (
						<button
							className='btn btn--primary'
							onClick={() => setCreating(true)}
						>
							<FiPlus />
							Create task
						</button>
					)}
				</div>
			</div>

			<div className='board__columns'>
				{STATUSES.map((s) => {
					const tasks = tasksFor(s.key);
					return (
						<section
							key={s.key}
							className={`column column--${s.key}${
								overColumn === s.key ? ' column--over' : ''
							}`}
							onDragOver={(e) => {
								e.preventDefault();
								if (overColumn !== s.key) setOverColumn(s.key);
							}}
							onDrop={(e) => handleDrop(e, s.key)}
						>
							<header className='column__header'>
								<span className='column__dot' style={{ backgroundColor: s.color }} />
								<span className='column__title'>{s.label}</span>
								<span className='column__count'>{tasks.length}</span>
							</header>
							<div className='column__body'>
								{tasks.map((t) => (
									<TaskCard
										key={t._id}
										item={t}
										issueKey={`TM-${orderMap[t._id]}`}
										onDragEnd={() => setOverColumn(null)}
									/>
								))}
								{tasks.length === 0 && (
									<div className='column__empty'>Drop tasks here</div>
								)}
							</div>
						</section>
					);
				})}
			</div>
		</div>
	);
};

export default TaskManager;