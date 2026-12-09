import fs from 'node:fs';
import path from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
import {
  handleGeminiRequest,
  handleMandiRequest,
  handleWeatherRequest,
  readJsonBody,
  sendJson,
  type GeminiRequestBody,
} from './server/apiHandlers.ts';

function loadServerEnvFiles() {
  for (const fname of ['.env', '.env.local']) {
    const fpath = path.resolve(process.cwd(), fname);
    if (!fs.existsSync(fpath)) continue;
    const lines = fs.readFileSync(fpath, 'utf8').split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eq = trimmed.indexOf('=');
      if (eq === -1) continue;
      const key = trimmed.slice(0, eq).trim();
      let val = trimmed.slice(eq + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      if (!process.env[key]) {
        process.env[key] = val;
      }
    }
  }
}

function smartFarmerApiPlugin(): Plugin {
  return {
    name: 'smart-farmer-api-middleware',
    configureServer(server) {
      loadServerEnvFiles();

      server.middlewares.use('/api/gemini', async (req, res, next) => {
        if (req.method !== 'POST') return next();
        try {
          const body = (await readJsonBody(req)) as unknown as GeminiRequestBody;
          const result = await handleGeminiRequest(body);
          sendJson(res, 200, result);
        } catch (err: unknown) {
          sendJson(res, 500, {
            error: err instanceof Error ? err.message : 'Internal server error',
          });
        }
      });

      server.middlewares.use('/api/mandi', async (req, res, next) => {
        if (req.method !== 'GET') return next();
        try {
          const url = new URL(req.url || '/', 'http://localhost');
          const result = await handleMandiRequest({
            crop: url.searchParams.get('crop') || undefined,
            state: url.searchParams.get('state') || undefined,
            district: url.searchParams.get('district') || undefined,
          });
          sendJson(res, 200, result);
        } catch (err: unknown) {
          sendJson(res, 500, {
            error: err instanceof Error ? err.message : 'Internal server error',
          });
        }
      });

      server.middlewares.use('/api/weather', async (req, res, next) => {
        if (req.method !== 'GET') return next();
        try {
          const url = new URL(req.url || '/', 'http://localhost');
          const result = await handleWeatherRequest({
            lat: url.searchParams.get('lat') || undefined,
            lon: url.searchParams.get('lon') || undefined,
            location: url.searchParams.get('location') || undefined,
          });
          sendJson(res, 200, result);
        } catch (err: unknown) {
          sendJson(res, 500, {
            error: err instanceof Error ? err.message : 'Internal server error',
          });
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), smartFarmerApiPlugin()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          charts: ['recharts'],
          i18n: ['i18next', 'react-i18next', 'i18next-browser-languagedetector'],
          export: ['jspdf', 'jspdf-autotable', 'xlsx'],
          supabase: ['@supabase/supabase-js'],
        },
      },
    },
  },
});
