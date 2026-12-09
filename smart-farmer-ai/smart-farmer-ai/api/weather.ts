import type { IncomingMessage, ServerResponse } from 'node:http';
import { handleWeatherRequest, sendJson } from '../server/apiHandlers.ts';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (req.method !== 'GET') {
    return sendJson(res, 405, { error: 'Method Not Allowed' });
  }
  try {
    const url = new URL(req.url || '/', 'http://localhost');
    const result = await handleWeatherRequest({
      lat: url.searchParams.get('lat') || undefined,
      lon: url.searchParams.get('lon') || undefined,
      location: url.searchParams.get('location') || undefined,
    });
    return sendJson(res, 200, result);
  } catch (err: unknown) {
    return sendJson(res, 500, {
      error: err instanceof Error ? err.message : 'Internal server error',
    });
  }
}
