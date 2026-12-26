import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

export default defineConfig(({ mode }) => {
  const preview = mode === 'preview'
  const target = loadEnv(mode, process.cwd(), '').API_ORIGIN
  const forward = { target, changeOrigin: true }
  return {
    // Preview builds are one self-contained HTML file using a saved catalogue.
    plugins: [react(), ...(preview ? [viteSingleFile()] : [])],
    define: { __PREVIEW__: JSON.stringify(preview) },
    server: target ? { proxy: { '/api': forward, '^/listing-.*': forward } } : undefined,
  }
})
