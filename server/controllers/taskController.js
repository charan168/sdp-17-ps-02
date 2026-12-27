const Task = require('../models/task.model');
const Project = require('../models/project.model');
const User = require('../models/user.model');
const { isObjectIdOrHexString: valid } = require('mongoose');
const allowed = (id) => ({ $or: [{ owner: id }, { members: id }] });
const populated = (query) => query.populate('owner members', 'username');
const projects = async (req, res) =>
	res.json(await populated(Project.find(allowed(req.user.id))).sort({ createdAt: 1 }));
const createProject = async (req, res) => {
	const { name } = req.body;
	if (typeof name !== 'string' || !name.trim())
		return res.status(400).json({ message: 'Enter a project name' });
	const project = await Project.create({ name, owner: req.user.id, expiresAt: req.user.expiresAt });
	res.status(201).json(await populated(Project.findById(project._id)));
};
const addMember = async (req, res) => {
	if (req.user.demo)
		return res.status(403).json({ message: 'Demo accounts cannot add team members' });
	const project = await Project.findOne({ _id: req.params.id, owner: req.user.id });
	if (!project) return res.status(403).json({ message: 'Only owners can add members' });
	const member = await User.findOne({
		expiresAt: { $exists: false },
		email: String(req.body.email).trim().toLowerCase(),
	});
	if (!member) return res.status(404).json({ message: 'No registered account with this email' });
	if (member.id === req.user.id) return res.status(400).json({ message: 'Already the owner' });
	project.members.addToSet(member._id);
	await project.save();
	req.app
		.get('io')
		?.to([req.user.id, ...project.members.map(String)])
		.emit('projects');
	res.json(await populated(Project.findById(project._id)));
};
const scope = async (req, res, next) => {
	const project = req.query.project;
	const user = await User.findById(req.user.id).select('username');
	if (!user) return res.status(401).json({ message: 'Sign in again' });
	req.actor = user.username;
	req.filter = { project: null, createdBy: user._id };
	req.people = [user.id];
	if (project) {
		const team = valid(project) && (await Project.findOne({ _id: project, ...allowed(user._id) }));
		if (!team) return res.status(404).json({ message: 'Project unavailable' });
		req.filter = { project: team._id };
		req.people = [team.owner, ...team.members].map(String);
	}
	if (req.method !== 'GET')
		res.on('finish', () => {
			if (res.statusCode < 300)
				req.app
					.get('io')
					?.to(req.people)
					.emit('tasks', req.query.project || '');
		});
	next();
};
const getAllTasks = async (req, res) =>
	res.json(await Task.find(req.filter).sort({ createdAt: -1 }));
const fields = [
	'task',
	'description',
	'priority',
	'label',
	'start',
	'due',
	'status',
	'subtasks',
	'assignee',
];
const save = async (req, res) => {
	const id = req.params.id;
	const task = id
		? valid(id) && (await Task.findOne({ ...req.filter, _id: id }))
		: new Task({ ...req.filter, createdBy: req.user.id, expiresAt: req.user.expiresAt });
	if (!task) return res.status(404).json({ message: 'Task unavailable' });
	if (req.method === 'DELETE') {
		await task.deleteOne();
		return res.json({ id });
	}
	const body = req.body;
	if (body.version !== undefined && task.__v !== body.version)
		return res.status(409).json({ message: 'Task changed. Reopen it to see the latest changes.' });
	if (req.path.startsWith('/comment/')) {
		const text = body.text;
		if (typeof text !== 'string' || !text.trim() || text.length > 2000)
			return res.status(400).json({ message: 'Enter a comment up to 2000 characters' });
		const updated = await Task.findOneAndUpdate(
			{ ...req.filter, _id: id },
			{ $push: { comments: { by: req.actor, text: text.trim() } } },
			{ new: true, runValidators: true },
		);
		return res.json(updated);
	} else {
		const move = id && !req.path.startsWith('/edit/');
		if (move && !body.status) return res.status(400).json({ message: 'Choose a status' });
		if (!move && (typeof body.task !== 'string' || !body.task.trim()))
			return res.status(400).json({ message: 'Enter a summary' });
		if (body.assignee && !req.people.includes(body.assignee))
			return res.status(400).json({ message: 'Choose a project member' });
		for (const field of move ? ['status'] : fields)
			if (body[field] !== undefined) task[field] = body[field];
		const changed = task.directModifiedPaths().filter((f) => fields.includes(f));
		task.activity.push({
			by: req.actor,
			action: !id
				? 'Created task'
				: move
					? 'Moved to ' + task.status
					: 'Updated ' + (changed.join(', ') || 'task'),
		});
	}
	await task.save();
	res.status(id ? 200 : 201).json(task);
};
module.exports = { addMember, projects, createProject, scope, getAllTasks, save };
