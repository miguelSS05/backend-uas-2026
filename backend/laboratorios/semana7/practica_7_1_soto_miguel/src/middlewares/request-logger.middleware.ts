import { STATUS_CODES } from 'node:http';
import type { Request, Response, NextFunction } from 'express';

export function requestLogger(req: Request, res: Response, next: NextFunction): void {
  const startNs: bigint = process.hrtime.bigint();

  res.on('finish', () => {
    const elapsedNs: bigint = process.hrtime.bigint() - startNs;
    const durationMs: string = (Number(elapsedNs) / 1_000_000).toFixed(2);
    const timestamp: string = new Date().toISOString();
    const statusText: string = STATUS_CODES[res.statusCode] ?? '';
    console.log(
      `[${timestamp}] ${req.method} ${req.originalUrl} ${res.statusCode} ${statusText} - ${durationMs} ms`
    );
  });

  next();
}
