import { Router } from 'express';
import { authenticateJWT } from '../../middlewares/auth.middleware.js';
import { authorizeRight } from '../../middlewares/authorize.middleware.js';
import { validateSchema } from '../../middlewares/validate.middleware.js';
import { CreateRoomSchema } from './dto/create-room.dto.js';
import { RoomsService } from './rooms.service.js';
import { RoomsController } from './rooms.controller.js';

export function createRoomsRouter(): Router {
  const router = Router();
  const service = new RoomsService();
  const controller = new RoomsController(service);

  /**
   * @openapi
   * /rooms:
   *   get:
   *     tags:
   *       - Rooms
   *     summary: Listar habitaciones registradas en el PMS
   *     description: Retorna el listado de habitaciones disponibles. Requiere token JWT válido y derecho `rooms:read`.
   *     security:
   *       - BearerAuth: []
   *     responses:
   *       '200':
   *         description: Listado de habitaciones recuperado exitosamente.
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/RoomsListResponse'
   *       '401':
   *         description: Token JWT ausente, inválido o expirado (RFC 7807).
   *         content:
   *           application/problem+json:
   *             schema:
   *               $ref: '#/components/schemas/ErrorRFC7807'
   *       '403':
   *         description: El rol autenticado no posee el permiso `rooms:read` (RFC 7807).
   *         content:
   *           application/problem+json:
   *             schema:
   *               $ref: '#/components/schemas/ErrorRFC7807'
   */
  router.get(
    '/',
    authenticateJWT,
    authorizeRight('rooms:read'),
    controller.list,
  );

  /**
   * @openapi
   * /rooms:
   *   post:
   *     tags:
   *       - Rooms
   *     summary: Registrar una nueva habitación (protegida con JWT, RBAC y Zod .strict())
   *     description: >
   *       Crea una nueva habitación tras ejecutar el pipeline defensivo completo:
   *       `authenticateJWT` → `authorizeRight('rooms:create')` → `validateSchema(CreateRoomSchema, 'body')`.
   *       Rechaza tipos inválidos y campos espurios (Mass Assignment) devolviendo HTTP 422 en formato RFC 7807.
   *     security:
   *       - BearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             $ref: '#/components/schemas/CreateRoomRequest'
   *           examples:
   *             CasoValido:
   *               summary: Payload válido (retorna HTTP 201 Created)
   *               value:
   *                 number: '305A'
   *                 type: SUITE
   *                 pricePerNight: 2450.5
   *                 capacity: 4
   *                 hotelId: 550e8400-e29b-41d4-a716-446655440000
   *             AtaqueMassAssignment:
   *               summary: Intento de Mass Assignment con id e isAdmin (retorna HTTP 422 RFC 7807)
   *               value:
   *                 number: '401'
   *                 type: DELUXE
   *                 pricePerNight: 1850
   *                 capacity: 2
   *                 hotelId: 550e8400-e29b-41d4-a716-446655440000
   *                 id: 11111111-1111-1111-1111-111111111111
   *                 isAdmin: true
   *     responses:
   *       '201':
   *         description: Habitación registrada exitosamente con únicamente las propiedades tipadas.
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/RoomCreatedResponse'
   *       '401':
   *         description: No autenticado — falta cabecera Authorization Bearer o token inválido (RFC 7807).
   *         content:
   *           application/problem+json:
   *             schema:
   *               $ref: '#/components/schemas/ErrorRFC7807'
   *       '403':
   *         description: Prohibido — el sujeto autenticado carece del derecho `rooms:create` (RFC 7807).
   *         content:
   *           application/problem+json:
   *             schema:
   *               $ref: '#/components/schemas/ErrorRFC7807'
   *       '422':
   *         description: Entidad no procesable — fallo de tipos/rangos o Mass Assignment detectado por Zod `.strict()` (RFC 7807).
   *         content:
   *           application/problem+json:
   *             schema:
   *               $ref: '#/components/schemas/ErrorRFC7807'
   */
  router.post(
    '/',
    authenticateJWT,
    authorizeRight('rooms:create'),
    validateSchema(CreateRoomSchema, 'body'),
    controller.create,
  );

  return router;
}
