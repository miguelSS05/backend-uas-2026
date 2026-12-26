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

  /**
   * @openapi
   * /reservations:
   *   get:
   *     tags:
   *       - Reservations
   *     summary: Listar reservaciones registradas
   *     security:
   *       - BearerAuth: []
   *     responses:
   *       '200':
   *         description: Listado de reservaciones.
   *       '401':
   *         description: Token JWT ausente o inválido (RFC 7807).
   *         content:
   *           application/problem+json:
   *             schema:
   *               $ref: '#/components/schemas/ErrorRFC7807'
   *       '403':
   *         description: Sin derecho `reservations:read` (RFC 7807).
   *         content:
   *           application/problem+json:
   *             schema:
   *               $ref: '#/components/schemas/ErrorRFC7807'
   */
  router.get(
    '/',
    authenticateJWT,
    authorizeRight('reservations:read'),
    controller.list,
  );

  /**
   * @openapi
   * /reservations:
   *   post:
   *     tags:
   *       - Reservations
   *     summary: Crear una nueva reservación con validación estricta de fechas
   *     security:
   *       - BearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             $ref: '#/components/schemas/CreateReservationRequest'
   *     responses:
   *       '201':
   *         description: Reservación creada exitosamente.
   *       '401':
   *         description: Token JWT ausente o inválido (RFC 7807).
   *         content:
   *           application/problem+json:
   *             schema:
   *               $ref: '#/components/schemas/ErrorRFC7807'
   *       '403':
   *         description: Sin derecho `reservations:create` (RFC 7807).
   *         content:
   *           application/problem+json:
   *             schema:
   *               $ref: '#/components/schemas/ErrorRFC7807'
   *       '422':
   *         description: Fechas invertidas, tipos inválidos o campos espurios (RFC 7807).
   *         content:
   *           application/problem+json:
   *             schema:
   *               $ref: '#/components/schemas/ErrorRFC7807'
   */
  router.post(
    '/',
    authenticateJWT,
    authorizeRight('reservations:create'),
    validateSchema(CreateReservationSchema, 'body'),
    controller.create,
  );

  return router;
}
