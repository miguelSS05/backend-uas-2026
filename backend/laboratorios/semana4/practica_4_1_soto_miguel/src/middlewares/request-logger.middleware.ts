import { performance } from 'node:perf_hooks';
import type { Request, Response, NextFunction } from 'express';

/**
 * Middleware de auditoría y observabilidad HTTP.
 * Registra método, ruta, código de estado y latencia con precisión submilisegundo.
 */
export function requestLogger(req: Request, res: Response, next: NextFunction): void {
  const startedAt = performance.now();

  res.on('finish', () => {
    const durationMs = (performance.now() - startedAt).toFixed(2);
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] ${req.method} ${req.originalUrl} -> ${res.statusCode} (${durationMs} ms)`);
  });

  next();
}
