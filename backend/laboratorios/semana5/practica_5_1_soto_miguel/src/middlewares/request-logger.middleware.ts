import { STATUS_CODES } from 'node:http';
import type { Request, Response, NextFunction } from 'express';

/**
 * Middleware de auditoría y latencia de alta precisión.
 * Intercepta el evento 'finish' del objeto Response y calcula el tiempo transcurrido
 * en nanosegundos usando process.hrtime.bigint(), convertido a milisegundos con dos decimales.
 *
 * Formato de salida:
 * [2026-09-21T10:15:30.123Z] GET /api/v1/projects 200 OK - 1.45 ms
 */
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
