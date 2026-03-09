import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import glsl from 'vite-plugin-glsl'
import path from 'path'
import { visualizer } from 'rollup-plugin-visualizer'

export default defineConfig({
  root: '.',
  publicDir: 'public',
  envDir: 'env',

  // Алиасы — @ для src
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },

  plugins: [
    react(),

    glsl({
      include: ['**/*.glsl', '**/*.vert', '**/*.frag'],
      watch: true,
      defaultExtension: 'glsl',
    }),

    visualizer({
      open: true,
      gzipSize: true,
      brotliSize: true,
      filename: 'bundle-stats.html',
    }),
  ],

  // Поддержка больших ассетов (GLB, HDR, текстуры)
  assetsInclude: [
    '**/*.glb',
    '**/*.gltf',
    '**/*.hdr',
    '**/*.exr',
    '**/*.png',
    '**/*.jpg',
    '**/*.webp',
    '**/*.bin',
  ],

  // Оптимизация сборки
  build: {
    target: 'esnext', // современные браузеры
    minify: 'esbuild',
    cssMinify: true,
    sourcemap: true,
    chunkSizeWarningLimit: 2000, // three + модели + glb часто превышают 1.5 МБ

    rollupOptions: {
      output: {
        // Группировка вендора
        manualChunks: (id) => {
          if (id.includes('node_modules')) {
            if (id.includes('three') || id.includes('@react-three')) {
              return 'three-vendor'
            }
            if (id.includes('react') || id.includes('zustand') || id.includes('leva')) {
              return 'react-vendor'
            }
            return 'vendor'
          }
        },
      },
    },
  },

  // Dev-сервер
  server: {
    host: '0.0.0.0',
    hmr: true,
    port: 5173,
    open: true,
    fs: {
      strict: true, // не позволяет выходить за root
    },
  },

  // Оптимизация зависимостей (особенно для three.js)
  optimizeDeps: {
    esbuildOptions: {
      target: 'es2020',
    },
    include: [
      'three',
      '@react-three/fiber',
      '@react-three/drei',
      'zustand',
    ],
  },

  // Для больших моделей — Draco и Meshopt
  // (добавь draco декодер в public/draco/)
  // Но это уже в drei/useGLTF — просто положи draco в public/draco/gltf/
})