import { Router } from 'express';
import type { DataSource } from 'typeorm';
import { UserService } from '../users/users.service.js';
import { AuthController } from './auth.controller.js';
import { loginSchema } from './auth.schema.js';
import { validateRequest } from '../../middlewares/validate.middleware.js';

export function createAuthRouter(dataSource: DataSource): Router {
  const router = Router();
  const userService = new UserService(dataSource);
  const authController = new AuthController(userService);

  router.post('/login', validateRequest(loginSchema, 'body'), authController.login);

  return router;
}
