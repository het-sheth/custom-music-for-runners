/**
 * /api/health - Health Check Endpoint
 */

import type { VercelRequest, VercelResponse } from '@vercel/node';

export default function handler(
  req: VercelRequest,
  res: VercelResponse
) {
  res.setHeader('Access-Control-Allow-Origin', '*');

  return res.status(200).json({
    status: 'ok',
    service: 'StrideSync API',
    version: '2.1.0',
    timestamp: new Date().toISOString(),
    endpoints: {
      coach: '/api/coach',
      music: '/api/music',
    },
  });
}
