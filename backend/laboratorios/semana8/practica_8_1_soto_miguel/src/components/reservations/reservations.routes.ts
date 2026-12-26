import { Router } from 'express';
import { authenticateJWT } from '../../middlewares/auth.middleware.js';
import { authorizeRight } from '../../middlewares/authorize.middleware.js';
import { validateSchema } from '../../middlewares/validate.middleware.js';
import { CreateReservationSchema } from './dto/create-reservation.dto.js';
import { ReservationsService } from './reservations.service.js';
import { ReservationsController } from './reservations.controller.js';

export function createReservationsRouter(): Router {
  const router = Router();
  const service = new ReservationsService();
  const controller = new ReservationsController(service);

  router.get(
    '/',
    authenticateJWT,
    authorizeRight('reservations:read'),
    controller.list,
  );

  // Pipeline estricto: AuthN (JWT) → AuthZ (RBAC) → Validación Zod (.strict + .refine) → Controller
  router.post(
    '/',
    authenticateJWT,
    authorizeRight('reservations:create'),
    validateSchema(CreateReservationSchema, 'body'),
    controller.create,
  );

  return router;
}
