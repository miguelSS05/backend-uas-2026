import type { Request, Response, NextFunction, RequestHandler } from 'express';
import type { ZodTypeAny } from 'zod';

export type ValidationTarget = 'body' | 'query' | 'params';

export function validateRequest<T extends ZodTypeAny>(
  schema: T,
  target: ValidationTarget = 'body'
): RequestHandler {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const result = await schema.safeParseAsync(req[target]);
    if (!result.success) {
      next(result.error);
      return;
    }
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
