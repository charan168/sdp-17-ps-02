const mongoose = require('mongoose');
const { mongoURI } = require('./config');

const connectDB = async () => {
	mongoose.set('strictQuery', false);
	const conn = await mongoose.connect(mongoURI);
	console.log(`MongoDB connected: ${conn.connection.host}`);
};

mongoose.connection.on('error', (err) => {
	console.error('MongoDB connection error:', err);
});

module.exports = connectDB;
