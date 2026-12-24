import type { ErrorRequestHandler, Request, Response, NextFunction } from 'express';
import { DomainError } from '@services/errors.js';

/** Middleware para rutas no encontradas (HTTP 404) */
export function notFoundHandler(req: Request, res: Response, _next: NextFunction): void {
  res.status(404).json({
    error: {
      code: 'ROUTE_NOT_FOUND',
      status: 404,
      message: `Ruta no encontrada: ${req.method} ${req.originalUrl}`,
      timestamp: new Date().toISOString(),
    },
  });
}

/**
 * Middleware global de manejo de excepciones.
 * Traduce errores puros de dominio (DomainError) y errores de JSON mal formado
 * a respuestas HTTP consistentes sin exponer trazas internas en producción.
 */
export const errorHandler: ErrorRequestHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  const timestamp = new Date().toISOString();

  if (err instanceof DomainError) {
    res.status(err.statusCode).json({
      error: {
        code: err.code,
        status: err.statusCode,
        message: err.message,
        timestamp,
      },
    });
    return;
  }

  if (err instanceof SyntaxError && 'status' in err && (err as { status?: number }).status === 400) {
    res.status(400).json({
      error: {
        code: 'MALFORMED_JSON',
        status: 400,
        message: 'El cuerpo de la solicitud no contiene un JSON válido.',
        timestamp,
      },
    });
    return;
  }

  console.error('[ERROR NO CONTROLADO]', err);
  res.status(500).json({
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      status: 500,
      message: 'Error interno inesperado en el servidor.',
      timestamp,
    },
  });
};
