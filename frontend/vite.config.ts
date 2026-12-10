import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Vite + React + Tailwind CSS v4 빌드 설정
export default defineConfig({
  plugins: [react(), tailwindcss()],
});
