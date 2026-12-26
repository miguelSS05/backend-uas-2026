import type { Request, Response, NextFunction } from 'express';
import { AppError, UnprocessableEntityError } from '../errors/app-error.js';

/**
 * Manejador global de errores (4 parámetros) conforme a IETF RFC 7807 (Problem Details).
 * Captura errores operacionales (401, 403, 404, 422), JSON malformado (400) y fallos
 * inesperados (500) evitando fugas de stack traces en producción.
 */
export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction,
): void {
  const timestamp = new Date().toISOString();

  if (err instanceof UnprocessableEntityError) {
    res
      .status(err.statusCode)
      .type('application/problem+json')
      .json({
        type: err.type,
        title: err.title,
        status: err.statusCode,
        detail: err.message,
        instance: req.originalUrl,
        timestamp,
        errors: err.errors,
      });
    return;
  }

  if (err instanceof AppError) {
    res
      .status(err.statusCode)
      .type('application/problem+json')
      .json({
        type: err.type,
        title: err.title,
        status: err.statusCode,
        detail: err.message,
        instance: req.originalUrl,
        timestamp,
      });
    return;
  }

  // Error de sintaxis JSON enviado por el cliente en express.json()
  if (err instanceof SyntaxError && 'status' in err && (err as { status?: number }).status === 400) {
    res
      .status(400)
      .type('application/problem+json')
      .json({
        type: 'https://api.pms.uas.edu.mx/errors/invalid-json',
        title: 'Bad Request',
        status: 400,
        detail: 'El cuerpo de la petición contiene sintaxis JSON inválida.',
        instance: req.originalUrl,
        timestamp,
      });
    return;
  }

  // Error no operacional (500)
  console.error(`[ERROR 500] ${req.method} ${req.originalUrl}:`, err);
  const isProd = process.env.NODE_ENV === 'production';

  res
    .status(500)
    .type('application/problem+json')
    .json({
      type: 'https://api.pms.uas.edu.mx/errors/internal-server-error',
      title: 'Internal Server Error',
      status: 500,
      detail: isProd
        ? 'Ocurrió un error interno inesperado al procesar la solicitud.'
        : err.message,
      instance: req.originalUrl,
      timestamp,
    });
}
