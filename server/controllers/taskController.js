const Task = require('../models/task.model');

const addTask = async (req, res, next) => {
	try {
		const { task } = req.body;

		if (!task || !task.trim()) {
			return res.status(400).json({ message: 'Please enter a task' });
		}
		if (task.trim().length < 10) {
			return res.status(400).json({ message: 'Task must be at least 10 characters' });
		}

		const created = await Task.create({ task: task.trim(), createdBy: req.user.id });
		return res.status(201).json(created);
	} catch (err) {
		next(err);
	}
};

const getAllTasks = async (req, res, next) => {
	try {
		const tasks = await Task.find({ createdBy: req.user.id }).sort({ createdAt: -1 });
		return res.status(200).json(tasks);
	} catch (err) {
		next(err);
	}
};

const editTask = async (req, res, next) => {
	try {
		const { task } = req.body;

		if (!task || task.trim().length < 10) {
			return res.status(400).json({ message: 'Task must be at least 10 characters' });
		}

		const updated = await Task.findOneAndUpdate(
			{ _id: req.params.id, createdBy: req.user.id },
			{ task: task.trim() },
			{ new: true, runValidators: true }
		);
		if (!updated) return res.status(404).json({ message: 'Task not found' });

		return res.status(200).json(updated);
	} catch (err) {
		next(err);
	}
};

const ALLOWED_STATUSES = ['backlog', 'todo', 'doing', 'done'];

const statusChange = async (req, res, next) => {
	try {
		const { status } = req.body;
		const task = await Task.findOne({ _id: req.params.id, createdBy: req.user.id });
		if (!task) return res.status(404).json({ message: 'Task not found' });

		if (!status) {
			return res.status(400).json({ message: 'Status is required' });
		}

		if (!ALLOWED_STATUSES.includes(status)) {
			return res.status(400).json({ message: 'Invalid status value' });
		}

		task.status = status;
		const updated = await task.save();
		return res.status(200).json(updated);
	} catch (err) {
		next(err);
	}
};

const deleteTask = async (req, res, next) => {
	try {
		const removed = await Task.findOneAndDelete({
			_id: req.params.id,
			createdBy: req.user.id,
		});
		if (!removed) return res.status(404).json({ message: 'Task not found' });

		return res.status(200).json({ message: 'Task deleted', id: removed._id });
	} catch (err) {
		next(err);
	}
};

module.exports = { addTask, getAllTasks, editTask, statusChange, deleteTask };
