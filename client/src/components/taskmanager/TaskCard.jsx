import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { BiPencil, BiTrash, BiCheck } from 'react-icons/bi';
import { deleteItem, editTask } from '../../redux/taskSlice';

const STATUS_LABELS = {
	backlog: 'Backlog',
	todo: 'To Do',
	doing: 'In Progress',
	done: 'Done',
};

const TaskCard = ({ item, issueKey, onDragEnd }) => {
	const dispatch = useDispatch();
	const [editing, setEditing] = useState(false);
	const [value, setValue] = useState(item.task);
	const [dragging, setDragging] = useState(false);

	const handleDragStart = (e) => {
		setDragging(true);
		e.dataTransfer.setData(
			'text/plain',
			JSON.stringify({ id: item._id, fromStatus: item.status })
		);
		e.dataTransfer.effectAllowed = 'move';
	};

	const handleDragEnd = () => {
		setDragging(false);
		if (onDragEnd) onDragEnd();
	};

	const startEdit = () => {
		setValue(item.task);
		setEditing(true);
	};

	const saveEdit = () => {
		const trimmed = value.trim();
		if (trimmed === item.task || trimmed.length < 10) {
			setEditing(false);
			setValue(item.task);
			return;
		}
		dispatch(editTask(item._id, trimmed));
		setEditing(false);
	};

	const getStatusBadgeClass = () => {
		switch (item.status) {
			case 'backlog': return 'status-badge--backlog';
			case 'todo': return 'status-badge--todo';
			case 'doing': return 'status-badge--doing';
			case 'done': return 'status-badge--done';
			default: return '';
		}
	};

	return (
		<article
			className={`task-card${dragging ? ' dragging' : ''}`}
			draggable
			onDragStart={handleDragStart}
			onDragEnd={handleDragEnd}
		>
			{editing ? (
				<input
					className='task-card__input'
					value={value}
					onChange={(e) => setValue(e.target.value)}
					autoFocus
				/>
			) : (
				<h3 className='task-card__title'>{item.task}</h3>
			)}

			{item.status && (
				<span className={`status-badge ${getStatusBadgeClass()}`}>
					{STATUS_LABELS[item.status] || item.status}
				</span>
			)}

			<div className='task-card__meta'>
				<span className='task-card__key'>{issueKey}</span>
				<div className='task-card__actions'>
					{editing ? (
						<button onClick={saveEdit} title='Save'>
							<BiCheck />
						</button>
					) : (
						<button onClick={startEdit} title='Edit'>
							<BiPencil />
						</button>
					)}
					<button onClick={() => dispatch(deleteItem(item._id))} title='Delete'>
						<BiTrash />
					</button>
				</div>
			</div>
		</article>
	);
};

export default TaskCard;