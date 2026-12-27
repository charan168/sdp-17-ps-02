const { randomUUID } = require('node:crypto');
const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../config');
const User = require('../models/user.model');
const Project = require('../models/project.model');
const Task = require('../models/task.model');
module.exports = async (req, res, next) => {
	try {
		const expiresAt = new Date(Date.now() + 86400000);
		const create = (username) =>
			User.create({
				username,
				email: randomUUID() + '@example.invalid',
				password: randomUUID(),
				expiresAt,
			});
		const [owner, editor] = await Promise.all([create('Alex Morgan'), create('Sam Rivera')]);
		const project = await Project.create({
			name: 'Website launch',
			owner: owner._id,
			members: [editor._id],
			expiresAt,
		});
		const cards = [
			['Plan the launch retrospective', 'backlog', 'Low', 'Planning', 7],
			['Research onboarding friction', 'backlog', 'Medium', 'Research', 5],
			['Review landing page copy', 'todo', 'High', 'Content', 1],
			['Check keyboard navigation', 'todo', 'Urgent', 'QA', -1],
			['Build responsive navigation', 'doing', 'High', 'Engineering', 2],
			['Polish mobile typography', 'doing', 'Medium', 'Design', 3],
			['Approve the color palette', 'done', 'Low', 'Design', -2],
			['Set up preview environment', 'done', 'Medium', 'Engineering', -3],
		];
		await Task.insertMany(
			cards.map(([task, status, priority, label, days], i) => ({
				task,
				status,
				priority,
				label,
				createdBy: owner._id,
				project: project._id,
				expiresAt,
				assignee: i % 2 ? owner._id : editor._id,
				start: new Date(Date.now() + (days - 2 - (i % 4)) * 86400000).toISOString().slice(0, 10),
				due: new Date(Date.now() + days * 86400000).toISOString().slice(0, 10),
				subtasks:
					i % 2
						? []
						: [
								{ text: 'Review requirements', done: true },
								{ text: 'Confirm with team', done: status === 'done' },
							],
				activity: [{ by: owner.username, action: 'Created task' }],
			})),
		);
		res.status(201).json({
			id: owner.id,
			username: owner.username,
			demo: true,
			project: project.id,
			token: jwt.sign({ id: owner.id, demo: true, expiresAt }, jwtSecret, { expiresIn: '24h' }),
		});
	} catch (e) {
		next(e);
	}
};
