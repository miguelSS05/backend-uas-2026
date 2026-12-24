import { Router } from 'express';
import { HealthService } from '@services/health.service.js';
import { HealthController } from '@controllers/health.controller.js';

export function createHealthRouter(): Router {
  const router = Router();
  const healthService = new HealthService();
  const healthController = new HealthController(healthService);

  router.get('/', healthController.check);

  return router;
}
