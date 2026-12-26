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

  router.get(
    '/',
    authenticateJWT,
    authorizeRight('rooms:read'),
    controller.list,
  );

  // Pipeline estricto de seguridad: AuthN (JWT) → AuthZ (RBAC) → Validación Zod (.strict) → Controller
  router.post(
    '/',
    authenticateJWT,
    authorizeRight('rooms:create'),
    validateSchema(CreateRoomSchema, 'body'),
    controller.create,
  );

  return router;
}
