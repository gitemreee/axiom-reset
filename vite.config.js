import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// İki çıktı modu:
// - `npm run build`        → dist/        (Netlify için normal çıktı)
// - `npm run build:single` → dist-single/ (tek dosyalık taşınabilir index.html)
export default defineConfig(({ mode }) => ({
  base: './',
  plugins: mode === 'single' ? [viteSingleFile()] : [],
  build: {
    outDir: mode === 'single' ? 'dist-single' : 'dist',
    emptyOutDir: true,
    target: 'es2019'
  },
  test: {
    environment: 'jsdom',
    include: ['tests/**/*.test.js']
  }
}));
