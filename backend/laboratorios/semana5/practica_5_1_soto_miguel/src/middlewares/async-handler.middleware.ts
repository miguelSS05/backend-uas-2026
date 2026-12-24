import type { Request, Response, NextFunction, RequestHandler } from 'express';

export type AsyncRequestHandler = (
  req: Request,
  res: Response,
  next: NextFunction
) => Promise<void>;

/**
 * Función wrapper para controladores asíncronos en Express.
 * Captura cualquier promesa rechazada y la canaliza automáticamente hacia next(err)
 * para ser procesada por el middleware global RFC 7807 sin derribar el proceso Node.js.
 */
export function asyncHandler(fn: AsyncRequestHandler): RequestHandler {
  return (req: Request, res: Response, next: NextFunction): void => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
