import visitor from './api/visitor';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';
import path from 'path';

// https://vitejs.dev/config/
export default defineConfig({
  server: {
    host: '::',
    port: 8080,
  },
  plugins: [
    react(),
    {
      name: 'visitor-ip',
      configureServer(server) {
        server.middlewares.use('/api/visitor', visitor);
      },
      configurePreviewServer(server) {
        server.middlewares.use('/api/visitor', visitor);
      },
    },
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
