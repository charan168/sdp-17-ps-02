const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema(
	{
		task: { type: String, required: true, minlength: 10, trim: true },
		status: {
			type: String,
			default: 'backlog',
		},
		createdBy: {
			type: mongoose.Schema.Types.ObjectId,
			ref: 'User',
			required: true,
			index: true,
		},
	},
	{ timestamps: true }
);

module.exports = mongoose.model('Task', taskSchema);