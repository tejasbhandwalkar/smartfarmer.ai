import type { IncomingMessage, ServerResponse } from 'node:http';
import { handleMandiRequest, sendJson } from '../server/apiHandlers.ts';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (req.method !== 'GET') {
    return sendJson(res, 405, { error: 'Method Not Allowed' });
  }
  try {
    const url = new URL(req.url || '/', 'http://localhost');
    const result = await handleMandiRequest({
      crop: url.searchParams.get('crop') || undefined,
      state: url.searchParams.get('state') || undefined,
      district: url.searchParams.get('district') || undefined,
    });
    return sendJson(res, 200, result);
  } catch (err: unknown) {
    return sendJson(res, 500, {
      error: err instanceof Error ? err.message : 'Internal server error',
    });
  }
}
