const mongoose = require('mongoose');
const user = { type: mongoose.Schema.Types.ObjectId, ref: 'User' };
module.exports = mongoose.model(
	'Project',
	new mongoose.Schema(
		{
			expiresAt: { type: Date, expires: 0 },
			name: { type: String, required: true, trim: true, maxlength: 60 },
			owner: { ...user, required: true, index: true },
			members: [user],
		},
		{ timestamps: true },
	),
);
