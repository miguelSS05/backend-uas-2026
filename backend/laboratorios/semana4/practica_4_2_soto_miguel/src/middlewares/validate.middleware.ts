import type { Request, Response, NextFunction, RequestHandler } from 'express';
import type { ZodTypeAny } from 'zod';

export type ValidationTarget = 'body' | 'query' | 'params';

/**
 * Middleware Fábrica de Validación con Zod.
 * Recibe un esquema Zod y el segmento de la petición HTTP a inspeccionar
 * ('body', 'query' o 'params'). Intercepta errores de esquema antes de que
 * la petición alcance el Controlador y los delega al manejador global RFC 7807.
 */
export function validateRequest<T extends ZodTypeAny>(
  schema: T,
  target: ValidationTarget = 'body'
): RequestHandler {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const result = await schema.safeParseAsync(req[target]);

    if (!result.success) {
      // Propaga el ZodError al middleware global de manejo de excepciones
      next(result.error);
      return;
    }

    // Reemplaza/expone los datos validados y transformados de forma segura
    if (target === 'body') {
      req.body = result.data;
    } else {
      res.locals.validated = {
        ...(res.locals.validated ?? {}),
        [target]: result.data,
      };
    }

    next();
  };
}
