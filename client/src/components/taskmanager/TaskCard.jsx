import { initials } from '../../board';
import PropTypes from 'prop-types';
import { useSelector, useDispatch } from 'react-redux';
import { FiCalendar, FiCheckSquare, FiMessageSquare } from 'react-icons/fi';
import { moveTask, currentProject } from '../../redux/taskSlice';
import { statuses, issueKey, fmt, overdue } from '../../board';

export default function TaskCard({ item, onMoveStart, open }) {
	const dispatch = useDispatch(),
		project = useSelector(currentProject),
		user = useSelector((s) => s.auth.currentUser);
	const person = project
		? [project.owner, ...project.members].find((u) => u._id === item.assignee)
		: user;
	const checks = item.subtasks || [];
	return (
		<article
			className="task-card"
			onPointerDown={(e) => {
				if (!e.isPrimary || e.button !== 0 || e.target.closest('button, select, input')) return;
				if (e.pointerType === 'touch' && !e.target.closest('.drag-grip')) return;
				onMoveStart(e, item);
			}}
		>
			<span className="drag-grip" aria-hidden="true" title="Drag to move">
				⠿
			</span>
			<div className="chips">
				<span className={'priority ' + item.priority}>{item.priority}</span>
				{item.label && <span className="tag">{item.label}</span>}
			</div>
			<h3 className="task-card__title">
				<a
					draggable={false}
					href={'?edit=' + item._id}
					onClick={(e) => {
						e.preventDefault();
						open();
					}}
				>
					{item.task}
				</a>
			</h3>
			<div className="chips">
				{item.due && (
					<span className={overdue(item) ? 'late' : ''}>
						<FiCalendar />
						{fmt(item.due)}
					</span>
				)}
				{!!checks.length && (
					<span>
						<FiCheckSquare />
						{checks.filter((c) => c.done).length}/{checks.length}
					</span>
				)}
				{!!item.comments?.length && (
					<span>
						<FiMessageSquare />
						{item.comments.length}
					</span>
				)}
			</div>
			<div className="row">
				<select
					className={'status-badge status-badge--' + item.status}
					aria-label={'Move ' + issueKey(item)}
					value={item.status}
					onChange={(e) => dispatch(moveTask(item._id, e.target.value))}
				>
					{statuses.map((s) => (
						<option key={s.key} value={s.key}>
							{s.label}
						</option>
					))}
				</select>
				<span className="spacer" />
				{person && (
					<span className="avatar" title={person.username}>
						{initials(person.username)}
					</span>
				)}
			</div>
			<div className="task-card__meta">
				{issueKey(item)}
				<button onClick={open}>Details</button>
			</div>
		</article>
	);
}
TaskCard.propTypes = {
	item: PropTypes.object.isRequired,
	onMoveStart: PropTypes.func.isRequired,
	open: PropTypes.func.isRequired,
};
