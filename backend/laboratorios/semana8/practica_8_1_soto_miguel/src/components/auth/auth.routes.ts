import { Router } from 'express';
import { AuthController, LoginSchema } from './auth.controller.js';
import { validateSchema } from '../../middlewares/validate.middleware.js';

export function createAuthRouter(): Router {
  const router = Router();
  const controller = new AuthController();

  router.post('/login', validateSchema(LoginSchema, 'body'), controller.login);

  return router;
}
