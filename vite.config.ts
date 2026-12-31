import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Relativní cesty: appka tak běží i v podsložce (GitHub Pages: /hlasovky/).
export default defineConfig({
  base: './',
  plugins: [react()],
  worker: { format: 'es' },
  optimizeDeps: { exclude: ['@huggingface/transformers', 'onnxruntime-web'] },
  server: {
    // V produkci tyto hlavičky přidává public/sw.js; bez nich Whisper běží jen v jednom vlákně.
    headers: {
      'Cross-Origin-Opener-Policy': 'same-origin',
      'Cross-Origin-Embedder-Policy': 'require-corp',
    },
  },
})
