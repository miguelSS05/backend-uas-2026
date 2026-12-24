import type { Request, Response, NextFunction } from 'express';
import {
  AppError,
  ERROR_TYPE_BASE_URI,
  NotFoundError,
  ValidationError,
  type IValidationDetail,
} from '../errors/index.js';

/** Contrato de respuesta de error conforme a IETF RFC 7807 */
export interface IProblemDetails {
  readonly type: string;
  readonly title: string;
  readonly status: number;
  readonly detail: string;
  readonly instance: string;
  readonly timestamp: string;
  readonly invalidParams?: readonly IValidationDetail[];
}

/**
 * Middleware para rutas inexistentes: convierte cualquier ruta no registrada
 * en un NotFoundError tipado que delega al manejador global RFC 7807.
 */
export function notFoundHandler(req: Request, _res: Response, next: NextFunction): void {
  next(new NotFoundError(`La ruta '${req.method} ${req.originalUrl}' no existe en el sistema.`));
}

/**
 * Middleware global de captura de errores de 4 parámetros (IETF RFC 7807).
 * - Si err es instancia de AppError (operacional), responde con su payload estructurado.
 * - Si es un error de JSON mal formado (400), responde con RFC 7807 400.
 * - Si es un error desconocido/no operacional (500), registra la traza completa en consola
 *   y oculta el mensaje original en producción para evitar filtración de información sensible.
 */
export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  const timestamp = new Date().toISOString();
  const instance = req.originalUrl.split('?')[0] || req.path;
  const isProduction = process.env.NODE_ENV === 'production';

  // 1. Errores tipados de dominio (AppError y subclases)
  if (err instanceof AppError) {
    if (!err.isOperational) {
      console.error(`[${timestamp}] [ERROR NO OPERACIONAL] ${req.method} ${req.originalUrl}`, err);
    }

    const problem: IProblemDetails = {
      type: err.type,
      title: err.title,
      status: err.statusCode,
      detail: err.message,
      instance,
      timestamp,
      ...(err instanceof ValidationError ? { invalidParams: err.invalidParams } : {}),
    };

    res.status(err.statusCode).type('application/problem+json').json(problem);
    return;
  }

  // 2. JSON sintácticamente mal formado en express.json()
  if (err instanceof SyntaxError && 'status' in err && (err as { status?: number }).status === 400) {
    const problem: IProblemDetails = {
      type: `${ERROR_TYPE_BASE_URI}/malformed-json`,
      title: 'JSON Mal Formado',
      status: 400,
      detail: 'El cuerpo de la petición no contiene un JSON sintácticamente válido.',
      instance,
      timestamp,
    };

    res.status(400).type('application/problem+json').json(problem);
    return;
  }

  // 3. Errores desconocidos / no controlados (HTTP 500)
  console.error(
    `[${timestamp}] [UNHANDLED ERROR 500] ${req.method} ${req.originalUrl}\n`,
    err.stack ?? err
  );

  const problem: IProblemDetails = {
    type: `${ERROR_TYPE_BASE_URI}/internal-server-error`,
    title: 'Error Interno del Servidor',
    status: 500,
    detail: isProduction
      ? 'Ocurrió un error interno inesperado. Contacte al administrador del sistema.'
      : err.message || 'Ocurrió un error interno inesperado.',
    instance,
    timestamp,
  };

  res.status(500).type('application/problem+json').json(problem);
}
