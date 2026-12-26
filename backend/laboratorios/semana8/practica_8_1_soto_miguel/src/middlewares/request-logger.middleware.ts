import type { Request, Response, NextFunction } from 'express';

/**
 * Middleware de auditoría y medición de latencia de alta precisión con process.hrtime.bigint().
 */
export function requestLogger(req: Request, res: Response, next: NextFunction): void {
  const startNs = process.hrtime.bigint();

  res.on('finish', () => {
    const durationMs = Number(process.hrtime.bigint() - startNs) / 1_000_000;
    const timestamp = new Date().toISOString();
    const statusText = res.statusMessage || '';
    console.log(
      `[${timestamp}] ${req.method} ${req.originalUrl} ${res.statusCode} ${statusText} - ${durationMs.toFixed(2)} ms`,
    );
  });

  next();
}
