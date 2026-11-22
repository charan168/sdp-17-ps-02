const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../config');

const auth = (req, res, next) => {
	const header = req.headers.authorization;

	if (!header || !header.startsWith('Bearer ')) {
		return res.status(401).json({ message: 'Not authorized, no token' });
	}

	const token = header.split(' ')[1];

	try {
		const decoded = jwt.verify(token, jwtSecret);
		req.user = decoded;
		next();
	} catch (err) {
		return res.status(401).json({ message: 'Not authorized, token invalid or expired' });
	}
};

module.exports = auth;
