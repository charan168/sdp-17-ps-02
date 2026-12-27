const path = require('path');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

module.exports = {
	port: process.env.PORT || 4000,
	mongoURI: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/taskmanager',
	jwtSecret: process.env.JWT_SECRET || 'dev_secret_change_me',
	jwtExpiresIn: process.env.JWT_EXPIRES_IN || '24h',
	clientUrl: process.env.CLIENT_URL || process.env.RENDER_EXTERNAL_URL || 'http://localhost:5173',
	nodeEnv: process.env.NODE_ENV || 'development',
};
