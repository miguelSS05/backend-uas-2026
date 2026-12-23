import express, { type Express } from 'express';
import { projectsRouter } from './routes/projects.routes.js';
import { globalErrorHandler } from './middlewares/error-handler.middleware.js';

export function createApp(): Express {
  const app = express();

  app.use(express.json());
  app.use('/api/v1/projects', projectsRouter);

  // Middleware global RFC 7807 siempre al final de la cadena
  app.use(globalErrorHandler);

  return app;
}
