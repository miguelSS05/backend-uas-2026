import type { Request, Response, NextFunction } from 'express';
import type { ZodTypeAny, ZodIssue } from 'zod';
import { UnprocessableEntityError, type IValidationFieldError } from '../errors/app-error.js';

export type ValidationTarget = 'body' | 'params' | 'query';

/**
 * Formatea cada ZodIssue en un contrato uniforme `{ field, rule, message }`,
 * exponiendo explícitamente las llaves espurias cuando `.strict()` detecta Mass Assignment.
 */
function formatZodIssue(issue: ZodIssue, target: ValidationTarget): IValidationFieldError {
  if (issue.code === 'unrecognized_keys') {
    return {
      field: issue.keys.join(', '),
      rule: issue.code,
      message: issue.message, // Zod v3: "Unrecognized key(s) in object: '...'"
    };
  }

  return {
    field: issue.path.length > 0 ? issue.path.join('.') : target,
    rule: issue.code,
    message: issue.message,
  };
}

/**
 * Middleware fábrica genérico de validación en tiempo de ejecución con Zod.
 * Intercepta `req[target]` mediante `safeParse()` (no bloqueante, sin excepciones lanzadas):
 *  - Éxito: reemplaza `req[target]` con `result.data` sanitizado y tipado, y delega a `next()`.
 *  - Fallo: genera una excepción `UnprocessableEntityError` (HTTP 422 RFC 7807) con
 *    el arreglo detallado `{ field, rule, message }` antes de alcanzar el Controlador.
 */
export function validateSchema<T extends ZodTypeAny>(
  schema: T,
  target: ValidationTarget = 'body',
) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req[target]);

    if (!result.success) {
      const formattedErrors = result.error.issues.map((issue) =>
        formatZodIssue(issue, target),
      );
      const detail = `La validación de '${target}' falló con ${formattedErrors.length} error(es) de esquema.`;
      return next(new UnprocessableEntityError(detail, formattedErrors));
    }

    // Reemplaza el segmento validado con el payload estrictamente tipado y sanitizado
    (req as unknown as Record<ValidationTarget, unknown>)[target] = result.data;
    return next();
  };
}
