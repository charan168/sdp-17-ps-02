const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const { clientUrl, jwtSecret } = require('./config');
module.exports = function attach(server, app) {
	const io = new Server(server, { cors: { origin: clientUrl } });
	io.use((socket, next) => {
		try {
			const { id, exp } = jwt.verify(socket.handshake.auth.token, jwtSecret);
			socket.data = { id, exp };
			next();
		} catch {
			next(new Error('Sign in again'));
		}
	});
	io.on('connection', (socket) => {
		socket.join(socket.data.id);
		const timeout = setTimeout(
			() => socket.disconnect(),
			Math.min(2147483647, socket.data.exp * 1000 - Date.now()),
		);
		socket.on('disconnect', () => clearTimeout(timeout));
	});
	app.set('io', io);
	return io;
};
