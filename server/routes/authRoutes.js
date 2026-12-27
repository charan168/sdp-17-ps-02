const express = require('express');
const router = express.Router();

const authController = require('../controllers/authController');

const { rateLimit } = require('express-rate-limit');
const limit = (max) =>
	rateLimit({
		windowMs: 15 * 60 * 1000,
		limit: max,
		standardHeaders: 'draft-7',
		legacyHeaders: false,
		message: { message: 'Too many requests. Please try again in 15 minutes.' },
	});
router.use('/demo', limit(15));
router.use('/register', limit(10));
router.use('/signin', limit(50));

router.route('/signin').post(authController.signin);
router.route('/register').post(authController.register);

router.post('/demo', require('../controllers/demo'));
module.exports = router;
