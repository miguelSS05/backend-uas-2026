import { Router } from 'express';
import { createHealthRouter } from '@/routes/health.routes.js';
import { createProjectRouter } from '@/routes/project.routes.js';

export function createApiRouter(): Router {
  const router = Router();

  router.use('/health', createHealthRouter());
  router.use('/api/v1/projects', createProjectRouter());

  return router;
}
