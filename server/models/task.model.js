const mongoose = require('mongoose');
const user = { type: mongoose.Schema.Types.ObjectId, ref: 'User' };
const dateField = {
	type: String,
	default: '',
	validate: (v) =>
		!v ||
		(/^\d{4}-\d\d-\d\d$/.test(v) &&
			!isNaN(Date.parse(v)) &&
			new Date(v).toISOString().slice(0, 10) === v),
};
const schema = new mongoose.Schema(
	{
		expiresAt: { type: Date, expires: 0 },
		task: { type: String, required: true, trim: true, maxlength: 240 },
		description: { type: String, maxlength: 5000, default: '' },
		priority: { type: String, enum: ['Low', 'Medium', 'High', 'Urgent'], default: 'Medium' },
		label: { type: String, trim: true, maxlength: 32, default: '' },
		start: dateField,
		due: dateField,
		subtasks: [
			{ text: { type: String, required: true, trim: true, maxlength: 200 }, done: Boolean },
		],
		status: { type: String, enum: ['backlog', 'todo', 'doing', 'done'], default: 'backlog' },
		createdBy: { ...user, required: true, index: true },
		project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', index: true, default: null },
		assignee: { ...user, default: null },
		activity: [{ by: String, action: String, at: { type: Date, default: Date.now } }],
		comments: [
			{
				by: String,
				text: { type: String, required: true, trim: true, maxlength: 2000 },
				at: { type: Date, default: Date.now },
			},
		],
	},
	{ timestamps: true, optimisticConcurrency: true },
);
schema.pre('validate', function () {
	if (this.start && (!this.due || this.start > this.due))
		this.invalidate('start', 'Choose a deadline on or after the start date');
});
module.exports = mongoose.model('Task', schema);
