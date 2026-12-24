import express, { type Express } from 'express';
import { createApiRouter } from '@/routes/index.js';
import { requestLogger } from '@middlewares/request-logger.middleware.js';
import { notFoundHandler, errorHandler } from '@middlewares/error-handler.middleware.js';

/**
 * Construye y configura la instancia de Express y el pipeline de middlewares.
 * Mantener app.ts separado de server.ts facilita pruebas unitarias e integración.
 */
export function createApp(): Express {
  const app = express();

  // 1. Parsers y observabilidad
  app.use(express.json());
  app.use(requestLogger);

  // 2. Enrutadores modulares
  app.use(createApiRouter());

  // 3. Manejo de rutas no encontradas y captura global de errores
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

export const app = createApp();
