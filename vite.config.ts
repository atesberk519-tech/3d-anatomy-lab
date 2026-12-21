import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import aiTeacherRoute from './api/ai-teacher.ts';
import type {
  MinimalIncomingMessage,
  MinimalServerResponse,
} from './api/ai-teacher.ts';

const nodeProcess = (
  globalThis as unknown as {
    process?: { cwd: () => string; env: Record<string, string | undefined> };
  }
).process;

export default defineConfig(({ mode }) => {
  const cwd = nodeProcess ? nodeProcess.cwd() : '.';
  const env = loadEnv(mode, cwd, '');
  if (nodeProcess) {
    if (env.GEMINI_API_KEY && !nodeProcess.env.GEMINI_API_KEY) {
      nodeProcess.env.GEMINI_API_KEY = env.GEMINI_API_KEY;
    }
    if (env.GEMINI_MODEL && !nodeProcess.env.GEMINI_MODEL) {
      nodeProcess.env.GEMINI_MODEL = env.GEMINI_MODEL;
    }
  }

  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'ai-teacher-dev-middleware',
        configureServer(server) {
          server.middlewares.use('/api/ai-teacher', (req, res) => {
            void aiTeacherRoute(
              req as unknown as MinimalIncomingMessage,
              res as unknown as MinimalServerResponse,
            );
          });
        },
      },
    ],
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (!id.includes('node_modules')) return undefined;
            if (
              id.includes('node_modules/three/') ||
              id.includes('node_modules/@react-three/') ||
              id.includes('node_modules/three-mesh-bvh/')
            ) {
              return 'three-vendor';
            }
            if (
              id.includes('node_modules/react/') ||
              id.includes('node_modules/react-dom/') ||
              id.includes('node_modules/zustand/')
            ) {
              return 'react-vendor';
            }
            return undefined;
          },
        },
      },
    },
  };
});
