export const statuses = [
	['backlog', 'Backlog', '#8494ac'],
	['todo', 'To Do', '#4783ff'],
	['doing', 'In Progress', '#f4a427'],
	['done', 'Done', '#17ba90'],
].map(([key, label, color]) => ({ key, label, color }));
export const priorities = ['Low', 'Medium', 'High', 'Urgent'];
export const issueKey = (t) => 'FP-' + t._id.slice(-6).toUpperCase();
export const dateKey = (d) =>
	[
		d.getFullYear(),
		String(d.getMonth() + 1).padStart(2, '0'),
		String(d.getDate()).padStart(2, '0'),
	].join('-');
export const overdue = (t) => !!t.due && t.due < dateKey(new Date()) && t.status !== 'done';
export const fmt = (iso) =>
	new Date(iso + 'T12:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

export function initials(name) {
	const parts = name.trim().split(/\s+/);
	return (parts.length > 1 ? parts[0][0] + parts.at(-1)[0] : name.slice(0, 2)).toUpperCase();
}
