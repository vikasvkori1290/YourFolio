import { defineConfig } from 'vite';
import tailwind from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
export default defineConfig({
  plugins: [react(), tailwind()],
  define: {
    'import.meta.env.VITE_VERCEL_DEPLOYMENT': JSON.stringify(process.env.VERCEL === '1'),
  },
  server: { port: 5173, strictPort: true, proxy: { '/api': 'http://127.0.0.1:3000' } },
});
