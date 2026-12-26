import express, { type Application, type Request, type Response, type NextFunction } from 'express';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from './config/swagger.config.js';
import { requestLogger } from './middlewares/request-logger.middleware.js';
import { errorHandler } from './middlewares/error-handler.middleware.js';
import { NotFoundError } from './errors/app-error.js';
import { createHealthRouter } from './routes/health.routes.js';
import { createAuthRouter } from './components/auth/auth.routes.js';
import { createRoomsRouter } from './components/rooms/rooms.routes.js';
import { createReservationsRouter } from './components/reservations/reservations.routes.js';

/**
 * Construye y configura la instancia Express del Sistema PMS con:
 *  - Fase 1: Middlewares globales (CORS, JSON, requestLogger)
 *  - Fase 2: Documentación interactiva OpenAPI 3.0.3 (/api/docs y /api/docs.json)
 *  - Fase 3: Rutas versionadas (/api/v1/health, /auth, /rooms, /reservations)
 *  - Fase 4: Manejadores finales (404 + errorHandler IETF RFC 7807)
 */
export function createApp(): Application {
  const app = express();

  // 1. Middlewares globales iniciales
  app.disable('x-powered-by');
  app.use(cors());
  app.use(express.json({ limit: '100kb' }));
  app.use(requestLogger);

  // 2. Documentación OpenAPI 3.0.3 (Swagger UI interactivo + especificación JSON cruda)
  app.use(
    '/api/docs',
    swaggerUi.serve,
    swaggerUi.setup(swaggerSpec, {
      explorer: true,
      customSiteTitle: 'PMS UAS FIM — OpenAPI 3.0.3 Swagger UI',
    }),
  );
  app.get('/api/docs.json', (_req: Request, res: Response) => {
    res.setHeader('Content-Type', 'application/json');
    res.status(200).json(swaggerSpec);
  });

  // 3. Rutas versionadas de la API
  app.use('/api/v1/health', createHealthRouter());
  app.use('/api/v1/auth', createAuthRouter());
  app.use('/api/v1/rooms', createRoomsRouter());
  app.use('/api/v1/reservations', createReservationsRouter());

  // 4. Manejadores finales (404 + RFC 7807)
  app.use((req: Request, _res: Response, next: NextFunction) => {
    next(new NotFoundError(`La ruta '${req.method} ${req.originalUrl}' no existe en la API.`));
  });
  app.use(errorHandler);

  return app;
}

export const app = createApp();
