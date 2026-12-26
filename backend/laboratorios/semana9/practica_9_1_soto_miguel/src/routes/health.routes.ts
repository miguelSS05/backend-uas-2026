import { Router, type Request, type Response } from 'express';

export function createHealthRouter(): Router {
  const router = Router();

  /**
   * @openapi
   * /health:
   *   get:
   *     tags:
   *       - Health
   *     summary: Verificar estado de salud del servidor PMS
   *     description: Endpoint público de monitoreo para validar disponibilidad del backend Express.js.
   *     responses:
   *       '200':
   *         description: Servicio operativo.
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 status:
   *                   type: string
   *                   example: UP
   *                 service:
   *                   type: string
   *                   example: pms-backend-openapi
   *                 timestamp:
   *                   type: string
   *                   format: date-time
   */
  router.get('/', (_req: Request, res: Response) => {
    res.status(200).json({
      status: 'UP',
      service: 'pms-backend-openapi',
      timestamp: new Date().toISOString(),
    });
  });

  return router;
}
