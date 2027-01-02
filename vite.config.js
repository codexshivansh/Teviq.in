import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import localPreview from './scripts/local-preview.mjs';

export default defineConfig({
  plugins: [react(), localPreview],
});
