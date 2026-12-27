const notFound = (req, res) => {
	res.status(404).json({ message: `Not found: ${req.originalUrl}` });
};

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
	if (err.name === 'ValidationError' || err.name === 'CastError')
		return res.status(400).json({ message: 'Check the task or project details' });
	if (err.name === 'VersionError')
		return res.status(409).json({ message: 'Task changed. Reopen it to see the latest changes.' });
	console.error(err.stack);
	const status = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;
	res.status(status).json({ message: status >= 500 ? 'Server error' : err.message });
};

module.exports = { notFound, errorHandler };
