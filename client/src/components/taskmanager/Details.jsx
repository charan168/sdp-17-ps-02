import PropTypes from 'prop-types';
import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import { FiX, FiTrash2, FiPlus } from 'react-icons/fi';
import { changeTask, currentProject } from '../../redux/taskSlice';
import { statuses, priorities, issueKey } from '../../board';

export default function Details() {
	const [params, set] = useSearchParams();
	const { AllTasks, loading } = useSelector((s) => s.task);
	const item = AllTasks.find((t) => t._id === params.get('edit'));
	const creating = params.get('create');
	if (loading || (!item && !creating)) return null;
	return (
		<Editor
			key={item?._id || creating}
			item={item}
			initial={creating}
			close={() => set({}, { replace: true })}
		/>
	);
}
Editor.propTypes = { item: PropTypes.object, initial: PropTypes.string, close: PropTypes.func };
function Editor({ item, initial, close }) {
	const [params] = useSearchParams();
	const project = useSelector(currentProject);
	const ref = useRef(),
		dispatch = useDispatch();
	const [checks, update] = useState(item?.subtasks || []);
	const [draft, type] = useState('');
	const [failure, report] = useState('');
	const [busy, working] = useState(false);
	const [version] = useState(item?.__v);
	const [remove, confirm] = useState(false);
	const [comment, write] = useState('');
	useEffect(() => {
		ref.current.showModal();
	}, []);
	const add = () => {
		if (draft.trim()) {
			update([...checks, { text: draft.trim(), done: false }]);
			type('');
		}
	};
	async function save(e) {
		e.preventDefault();
		const data = Object.fromEntries(new FormData(e.currentTarget));
		if (data.start && (!data.due || data.start > data.due)) {
			report('Choose a due date on or after the start date.');
			return;
		}
		data.assignee = data.assignee || null;
		data.subtasks = draft.trim() ? [...checks, { text: draft.trim(), done: false }] : checks;
		data.version = version;
		working(true);
		if (await dispatch(changeTask(item ? 'put' : 'post', item ? 'edit/' + item._id : 'add', data)))
			close();
		else
			report(
				'Changes could not be saved. Check your connection and reopen the task if someone else edited it.',
			);
		working(false);
	}
	return (
		<dialog className="drawer" ref={ref} onCancel={close}>
			<div className="row">
				<h2>{item ? issueKey(item) : 'Create task'}</h2>
				<span className="spacer" />
				<button title="Close" onClick={close}>
					<FiX />
				</button>
			</div>
			<form className="stack" onSubmit={save}>
				{failure && (
					<p role="alert" className="late">
						{failure}
					</p>
				)}
				<label>
					Summary
					<input
						name="task"
						required
						maxLength={240}
						defaultValue={item?.task}
						placeholder="What needs to be done?"
					/>
				</label>
				<label>
					Description
					<textarea
						name="description"
						rows={3}
						maxLength={5000}
						defaultValue={item?.description}
						placeholder="Add context or acceptance criteria"
					/>
				</label>
				<div className="pair">
					<label>
						Status
						<select name="status" defaultValue={item?.status || initial}>
							{statuses.map((s) => (
								<option key={s.key} value={s.key}>
									{s.label}
								</option>
							))}
						</select>
					</label>
					<label>
						Priority
						<select name="priority" defaultValue={item?.priority || 'Medium'}>
							{priorities.map((v) => (
								<option key={v}>{v}</option>
							))}
						</select>
					</label>
					<label>
						Start date
						<input type="date" name="start" defaultValue={item?.start || ''} />
					</label>
					<label>
						Due date
						<input
							type="date"
							name="due"
							defaultValue={item ? item.due : params.get('due') || ''}
						/>
					</label>
					<label>
						Label
						<input name="label" maxLength={32} placeholder="Design" defaultValue={item?.label} />
					</label>
				</div>
				{project && (
					<label>
						Assignee
						<select name="assignee" defaultValue={item?.assignee || ''}>
							<option value="">Unassigned</option>
							{[project.owner, ...project.members].map((u) => (
								<option key={u._id} value={u._id}>
									{u.username}
								</option>
							))}
						</select>
					</label>
				)}
				<strong>
					Subtasks · {checks.filter((c) => c.done).length}/{checks.length}
				</strong>
				{checks.map((c, i) => (
					<div className="row" key={i}>
						<label className="row">
							<input
								type="checkbox"
								checked={!!c.done}
								onChange={() =>
									update(checks.map((v, j) => (i === j ? { ...v, done: !v.done } : v)))
								}
							/>
							{c.text}
						</label>
						<button
							type="button"
							title="Remove subtask"
							onClick={() => update(checks.filter((_, j) => i !== j))}
						>
							<FiX />
						</button>
					</div>
				))}
				<div className="row">
					<input
						value={draft}
						maxLength={200}
						placeholder="Add a subtask"
						onChange={(e) => type(e.target.value)}
						onKeyDown={(e) => {
							if (e.key === 'Enter') {
								e.preventDefault();
								add();
							}
						}}
					/>
					<button type="button" title="Add subtask" onClick={add}>
						<FiPlus />
					</button>
				</div>
				<div className="row">
					<button disabled={busy} className="btn--primary">
						{item ? 'Save changes' : 'Create task'}
					</button>
					<button type="button" onClick={close}>
						Cancel
					</button>
					{item && (
						<button title="Delete" type="button" className="late" onClick={() => confirm(true)}>
							<FiTrash2 />
						</button>
					)}
				</div>
				{remove && (
					<div className="row">
						Delete this task?
						<button
							type="button"
							className="late"
							onClick={async () => {
								if (await dispatch(changeTask('delete', item._id))) close();
							}}
						>
							Delete task
						</button>
						<button type="button" onClick={() => confirm(false)}>
							Keep
						</button>
					</div>
				)}
			</form>
			{item && (
				<div className="stack">
					<h3>Comments</h3>
					{item.comments?.map((c) => (
						<div key={c._id}>
							<strong>{c.by}</strong> · {new Date(c.at).toLocaleString()}
							<p>{c.text}</p>
						</div>
					))}
					<form
						className="row"
						onSubmit={async (e) => {
							e.preventDefault();
							if (await dispatch(changeTask('post', 'comment/' + item._id, { text: comment })))
								write('');
						}}
					>
						<input
							placeholder="Write a comment"
							maxLength={2000}
							value={comment}
							onChange={(e) => write(e.target.value)}
						/>
						<button disabled={!comment.trim()}>Post</button>
					</form>
					<h3>Activity</h3>
					{item.activity
						?.slice()
						.reverse()
						.map((a) => (
							<p key={a._id}>
								{a.by} · {a.action}
								<br />
								<small>{new Date(a.at).toLocaleString()}</small>
							</p>
						))}
				</div>
			)}
		</dialog>
	);
}
