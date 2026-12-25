import type { Request, Response, NextFunction } from 'express';
import { ZodError, type ZodIssue } from 'zod';
import {
  AppError,
  ERROR_TYPE_BASE_URI,
  NotFoundError,
  ValidationError,
  type IInvalidParam,
} from '../errors/app-error.js';

export interface IProblemDetails {
  readonly type: string;
  readonly title: string;
  readonly status: number;
  readonly detail: string;
  readonly instance: string;
  readonly timestamp: string;
  readonly invalidParams?: readonly IInvalidParam[];
}

function mapZodIssues(issues: readonly ZodIssue[]): IInvalidParam[] {
  const mapped: IInvalidParam[] = [];
  for (const issue of issues) {
    if (issue.code === 'unrecognized_keys') {
      for (const key of issue.keys) {
        mapped.push({
          field: [...issue.path, key].join('.'),
          issue: `Propiedad no permitida "${key}" (rechazada por política .strict())`,
        });
      }
      continue;
    }
    mapped.push({
      field: issue.path.length > 0 ? issue.path.join('.') : 'payload',
      issue: issue.message,
    });
  }
  return mapped;
}

export function notFoundHandler(req: Request, _res: Response, next: NextFunction): void {
  next(new NotFoundError(`La ruta '${req.method} ${req.originalUrl}' no existe en el sistema.`));
}

/**
 * Middleware global de 4 parámetros conforme a IETF RFC 7807 (application/problem+json).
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

  if (err instanceof ZodError) {
    const invalidParams = mapZodIssues(err.issues);
    const count = invalidParams.length;
    const problem: IProblemDetails = {
      type: `${ERROR_TYPE_BASE_URI}/validation-failed`,
      title: 'Unprocessable Entity',
      status: 422,
      detail: `El payload enviado contiene ${count === 1 ? '1 error' : `${count} errores`} de validación de esquema.`,
      instance,
      timestamp,
      invalidParams,
    };
    res.status(422).type('application/problem+json').json(problem);
    return;
  }

  if (err instanceof AppError) {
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

  if (err instanceof SyntaxError && 'status' in err && (err as { status?: number }).status === 400) {
    res.status(400).type('application/problem+json').json({
      type: `${ERROR_TYPE_BASE_URI}/malformed-json`,
      title: 'Bad Request',
      status: 400,
      detail: 'El cuerpo de la petición no contiene un JSON sintácticamente válido.',
      instance,
      timestamp,
    });
    return;
  }

  console.error(`[${timestamp}] [UNHANDLED ERROR 500] ${req.method} ${req.originalUrl}\n`, err.stack ?? err);
  res.status(500).type('application/problem+json').json({
    type: `${ERROR_TYPE_BASE_URI}/internal-server-error`,
    title: 'Error Interno del Servidor',
    status: 500,
    detail: isProduction
      ? 'Ocurrió un error interno inesperado. Contacte al administrador del sistema.'
      : err.message || 'Ocurrió un error interno inesperado.',
    instance,
    timestamp,
  });
}
