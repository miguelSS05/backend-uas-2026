import { Router } from 'express';
import { AuthController, LoginSchema } from './auth.controller.js';
import { validateSchema } from '../../middlewares/validate.middleware.js';

export function createAuthRouter(): Router {
  const router = Router();
  const controller = new AuthController();

  /**
   * @openapi
   * /auth/login:
   *   post:
   *     tags:
   *       - Auth
   *     summary: Iniciar sesión y obtener token JWT (BearerAuth)
   *     description: >
   *       Autentica al usuario contra las cuentas del PMS y emite un token JWT HS256 con vigencia de 2 horas.
   *       Copie el campo `accessToken` de la respuesta y péguelo en el botón **Authorize** de Swagger UI.
   *       Cuentas de prueba: `admin@uas.edu.mx` / `Admin1234!` (`SUPER_ADMIN`) y `guest@uas.edu.mx` / `Guest1234!` (`GUEST`).
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             $ref: '#/components/schemas/LoginRequest'
   *           examples:
   *             SuperAdmin:
   *               summary: Administrador con permisos completos (rooms:*, reservations:*)
   *               value:
   *                 email: admin@uas.edu.mx
   *                 password: Admin1234!
   *             Guest:
   *               summary: Huésped sin permiso rooms:create (útil para probar HTTP 403)
   *               value:
   *                 email: guest@uas.edu.mx
   *                 password: Guest1234!
   *     responses:
   *       '200':
   *         description: Autenticación exitosa; devuelve accessToken JWT y metadatos del usuario.
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/LoginResponse'
   *       '401':
   *         description: Credenciales inválidas (RFC 7807).
   *         content:
   *           application/problem+json:
   *             schema:
   *               $ref: '#/components/schemas/ErrorRFC7807'
   *       '422':
   *         description: Error de validación de esquema Zod (RFC 7807).
   *         content:
   *           application/problem+json:
   *             schema:
   *               $ref: '#/components/schemas/ErrorRFC7807'
   */
  router.post('/login', validateSchema(LoginSchema, 'body'), controller.login);

  return router;
}
