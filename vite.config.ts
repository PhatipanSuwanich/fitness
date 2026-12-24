import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

function injectSwVersionPlugin(): Plugin {
  return {
    name: 'inject-sw-version',
    apply: 'build',
    closeBundle() {
      const swPath = path.resolve(__dirname, 'dist', 'sw.js');
      if (!fs.existsSync(swPath)) return;
      const version = `v${Date.now()}`;
      const content = fs.readFileSync(swPath, 'utf-8');
      fs.writeFileSync(swPath, content.replaceAll('__SW_VERSION__', version), 'utf-8');
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), injectSwVersionPlugin()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
});
