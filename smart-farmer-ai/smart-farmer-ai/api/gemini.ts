import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  handleGeminiRequest,
  readJsonBody,
  sendJson,
  type GeminiRequestBody,
} from '../server/apiHandlers.ts';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Method Not Allowed' });
  }
  try {
    const body = (await readJsonBody(req)) as unknown as GeminiRequestBody;
    const result = await handleGeminiRequest(body);
    return sendJson(res, 200, result);
  } catch (err: unknown) {
    return sendJson(res, 500, {
      error: err instanceof Error ? err.message : 'Internal server error',
    });
  }
}
