import type { ErrorRequestHandler, Request, Response, NextFunction } from 'express';
import { ZodError, type ZodIssue } from 'zod';

/** Representa un parámetro inválido individual conforme a la extensión de RFC 7807 */
export interface IInvalidParam {
  field: string;
  issue: string;
}

/** Contrato canónico de respuesta de error basado en IETF RFC 7807 */
export interface IProblemDetails {
  type: string;
  title: string;
  status: number;
  detail: string;
  instance: string;
  invalidParams?: IInvalidParam[];
}

const ERROR_BASE_URI = 'https://api.pms.uas.edu.mx/errors';

/**
 * Transforma la lista de ZodIssue en entradas legibles { field, issue }.
 * Desglosa explícitamente claves no reconocidas (.strict()) para evidenciar
 * intentos de sobreasignación de propiedades (Mass Assignment).
 */
function mapZodIssues(issues: readonly ZodIssue[]): IInvalidParam[] {
  const mapped: IInvalidParam[] = [];

  for (const issue of issues) {
    if (issue.code === 'unrecognized_keys') {
      for (const key of issue.keys) {
        const fieldPath = [...issue.path, key].join('.');
        mapped.push({
          field: fieldPath,
          issue: `Propiedad no permitida "${key}" (rechazada por política .strict() contra Mass Assignment)`,
        });
      }
      continue;
    }

    const field = issue.path.length > 0 ? issue.path.join('.') : 'payload';
    mapped.push({
      field,
      issue: issue.message,
    });
  }

  return mapped;
}

/**
 * Middleware global de captura de excepciones con formato IETF RFC 7807.
 */
export const globalErrorHandler: ErrorRequestHandler = (
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction
): void => {
  const instance = req.originalUrl.split('?')[0] || req.path;

  // 1. Errores de validación de esquema provenientes de Zod
  if (err instanceof ZodError) {
    const invalidParams = mapZodIssues(err.issues);
    const count = invalidParams.length;
    const plural = count === 1 ? '1 error' : `${count} errores`;

    const problem: IProblemDetails = {
      type: `${ERROR_BASE_URI}/validation-failed`,
      title: 'Unprocessable Entity',
      status: 422,
      detail: `El payload enviado contiene ${plural} de validación de esquema.`,
      instance,
      invalidParams,
    };

    res.status(422).type('application/problem+json').json(problem);
    return;
  }

  // 2. JSON sintácticamente mal formado en el cuerpo de la petición
  if (err instanceof SyntaxError && 'status' in err && (err as { status?: number }).status === 400) {
    const problem: IProblemDetails = {
      type: `${ERROR_BASE_URI}/malformed-json`,
      title: 'Bad Request',
      status: 400,
      detail: 'El cuerpo de la petición no contiene un JSON sintácticamente válido.',
      instance,
    };

    res.status(400).type('application/problem+json').json(problem);
    return;
  }

  // 3. Fallback para excepciones internas no controladas
  const problem: IProblemDetails = {
    type: `${ERROR_BASE_URI}/internal-server-error`,
    title: 'Internal Server Error',
    status: 500,
    detail: 'Ocurrió un error interno inesperado al procesar la solicitud.',
    instance,
  };

  res.status(500).type('application/problem+json').json(problem);
};
