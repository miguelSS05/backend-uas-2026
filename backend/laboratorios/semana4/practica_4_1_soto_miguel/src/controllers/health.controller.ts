import type { Request, Response, NextFunction } from 'express';
import type { HealthService } from '@services/health.service.js';

/**
 * Traductor HTTP para el recurso /health.
 * No contiene lógica de negocio; delega íntegramente en HealthService.
 */
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  public readonly check = (_req: Request, res: Response, next: NextFunction): void => {
    try {
      const status = this.healthService.getStatus();
      res.status(200).json({ data: status });
    } catch (error: unknown) {
      next(error);
    }
  };
}
