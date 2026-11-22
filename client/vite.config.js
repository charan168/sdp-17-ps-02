import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// https://vitejs.dev/config/
export default defineConfig({
	plugins: [react()],
	server: {
		port: 5173,
		proxy: {
			'/auth': { target: 'http://localhost:4000', changeOrigin: true },
			'/task/': { target: 'http://localhost:4000', changeOrigin: true },
		},
		configureServer(server) {
			server.middlewares.use((req, res, next) => {
				// Serve index.html for client-side routes (React Router)
				// Exclude API routes, auth routes, and task routes (proxy target)
				if (!req.path.startsWith('/api') && !req.path.startsWith('/auth') && !req.path.startsWith('/task')) {
					if (req.method === 'GET') {
						res.sendFile(path.resolve(__dirname, 'index.html'));
						return;
					}
				}
				next();
			});
		},
	},
});