const cors = require('cors');
const express = require('express');
const morgan = require('morgan');

const connectDB = require('./db');
const { port, clientUrl, nodeEnv } = require('./config');
const authRoutes = require('./routes/authRoutes');
const taskRoutes = require('./routes/taskRoutes');
const { notFound, errorHandler } = require('./middleware/error');

const app = express();

app.use(
	cors({
		origin: clientUrl,
		credentials: true,
	})
);
if (nodeEnv !== 'production') {
	app.use(morgan('dev'));
}
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.use('/auth', authRoutes);
app.use('/task', taskRoutes);

app.use(notFound);
app.use(errorHandler);

const start = async () => {
	try {
		await connectDB();
		app.listen(port, () => {
			console.log(`Server is running on port ${port}`);
		});
	} catch (err) {
		console.error('Failed to start server:', err.message);
		process.exit(1);
	}
};

start();
