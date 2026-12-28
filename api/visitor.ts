import type { IncomingMessage, ServerResponse } from 'node:http';
import { isIP } from 'node:net';

export default function visitor(req: IncomingMessage, res: ServerResponse) {
  const forwarded = req.headers['x-vercel-forwarded-for'];
  const address = process.env.VERCEL === '1'
    ? (typeof forwarded === 'string' ? forwarded.split(',')[0].trim() : undefined)
    : req.socket.remoteAddress;

  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify({ ip: address && isIP(address) ? address : null }));
}
