const cors = require('cors');
const express = require('express');
const morgan = require('morgan');

const connectDB = require('./db');
const { port, clientUrl, nodeEnv } = require('./config');
const authRoutes = require('./routes/authRoutes');
const taskRoutes = require('./routes/taskRoutes');
const { notFound, errorHandler } = require('./middleware/error');

const app = express();
if (process.env.RENDER === 'true') app.set('trust proxy', 1);

app.use(
	cors({
		origin: clientUrl,
		credentials: true,
	}),
);
if (nodeEnv === 'development') {
	app.use(morgan('dev'));
}
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (req, res) => {
	const connected = require('mongoose').connection.readyState === 1;
	res.status(connected ? 200 : 503).json({ status: connected ? 'ok' : 'unavailable' });
});

app.use('/auth', authRoutes);
app.use('/task', taskRoutes);

if (nodeEnv === 'production') {
	const path = require('node:path');
	const dist = path.resolve(__dirname, '../client/dist');
	app.use(express.static(dist));
	app.get(
		['/signin', '/signup', '/taskmanager', '/dashboard', '/calendar', '/timeline'],
		(_, res) => res.sendFile(path.join(dist, 'index.html')),
	);
}
app.use(notFound);
app.use(errorHandler);

const start = async () => {
	try {
		if (nodeEnv === 'production' && (!process.env.JWT_SECRET || !process.env.MONGO_URI))
			throw new Error('Configure JWT_SECRET and MONGO_URI');
		await connectDB();
		const server = require('node:http').createServer(app);
		require('./live')(server, app);
		server.listen(port, () => {
			console.log(`Server is running on port ${port}`);
		});
	} catch (err) {
		console.error('Failed to start server:', err.message);
		process.exit(1);
	}
};

if (require.main === module) start();
module.exports = app;
