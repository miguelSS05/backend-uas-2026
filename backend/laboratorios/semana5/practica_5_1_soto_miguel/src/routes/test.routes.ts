import { Router, type Request, type Response } from 'express';
import { NotFoundError, UnauthorizedError, ValidationError } from '../errors/index.js';
import { asyncHandler } from '../middlewares/async-handler.middleware.js';

export const testRouter = Router();

/**
 * GET /api/v1/test-success
 * Retorna 200 OK y permite verificar el log de latencia de alta precisión.
 */
testRouter.get('/test-success', (_req: Request, res: Response) => {
  res.status(200).json({
    status: 'ok',
    message: 'Pipeline operativo y latencia auditada con process.hrtime.bigint().',
    timestamp: new Date().toISOString(),
  });
});

/**
 * GET /api/v1/test-error-sync
 * Lanza sincrónicamente un NotFoundError (HTTP 404) capturado por Express.
 */
testRouter.get('/test-error-sync', (_req: Request, _res: Response) => {
  throw new NotFoundError("El proyecto con ID '999' no existe en el sistema.");
});

/**
 * GET /api/v1/test-error-async
 * Simula una promesa rechazada con un error 500 no controlado, capturada
 * mediante asyncHandler para demostrar que el proceso Node.js no se cae.
 */
testRouter.get(
  '/test-error-async',
  asyncHandler(async (_req: Request, _res: Response) => {
    await new Promise<void>((_resolve, reject) => {
      setTimeout(() => {
        reject(new Error('Fallo crítico de conexión con la base de datos interna (ECONNREFUSED)'));
      }, 10);
    });
  })
);

/**
 * GET /api/v1/test-validation (verificación adicional de ValidationError HTTP 400)
 */
testRouter.get('/test-validation', (_req: Request, _res: Response) => {
  throw new ValidationError([
    { field: 'title', issue: 'El título debe contener al menos 5 caracteres.' },
    { field: 'budget', issue: 'El presupuesto debe ser un número positivo mayor a 0.' },
  ]);
});

/**
 * GET /api/v1/test-unauthorized (verificación adicional de UnauthorizedError HTTP 401)
 */
testRouter.get('/test-unauthorized', (_req: Request, _res: Response) => {
  throw new UnauthorizedError('Token Bearer ausente o expirado.');
});
