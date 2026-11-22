const User = require('../models/user.model');
const jwt = require('jsonwebtoken');
const validator = require('email-validator');
const { jwtSecret, jwtExpiresIn } = require('../config');

const signToken = (user) =>
	jwt.sign({ id: user._id }, jwtSecret, { expiresIn: jwtExpiresIn });

const signin = async (req, res, next) => {
	try {
		const { email, password } = req.body;

		if (!email || !password) {
			return res.status(400).json({ message: 'Email and password are required' });
		}

		const user = await User.findOne({ email: String(email).toLowerCase() });
		if (!user) {
			return res.status(400).json({ message: 'Invalid email or password' });
		}

		const match = await user.comparePassword(password);
		if (!match) {
			return res.status(400).json({ message: 'Invalid email or password' });
		}

		return res.status(200).json({
			token: signToken(user),
			username: user.username,
			email: user.email,
			id: user._id,
		});
	} catch (err) {
		next(err);
	}
};

const register = async (req, res, next) => {
	try {
		const { username, email, password } = req.body;

		if (!username) return res.status(400).json({ message: 'Username is required' });
		if (!email) return res.status(400).json({ message: 'Email is required' });
		if (!validator.validate(email)) {
			return res.status(400).json({ message: 'Enter a valid email address' });
		}
		if (!password || password.length < 6) {
			return res.status(400).json({ message: 'Password must be at least 6 characters' });
		}

		const existing = await User.findOne({ email: String(email).toLowerCase() });
		if (existing) {
			return res.status(400).json({ message: 'Email is already registered' });
		}

		const user = await User.create({ email, username, password });
		return res.status(201).json({
			token: signToken(user),
			username: user.username,
			email: user.email,
			id: user._id,
		});
	} catch (err) {
		next(err);
	}
};

module.exports = { signin, register };
