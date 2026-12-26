import type { Request, Response, NextFunction } from 'express';
import { ForbiddenError, UnauthorizedError } from '../errors/app-error.js';
import { hasPermission } from '../utils/permissions.util.js';

/**
 * Middleware fábrica de autorización granular RBAC (AuthZ).
 * Desacopla el endpoint de nombres de roles verificando derechos atómicos
 * (`dominio:acción`) con soporte de comodines de dominio (`rooms:*`).
 */
export function authorizeRight(requiredRight: string) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new UnauthorizedError('Sesión no autenticada antes de evaluar permisos.'));
    }

    if (!hasPermission(req.user.rights, requiredRight)) {
      return next(
        new ForbiddenError(
          `Acceso denegado: el rol '${req.user.role}' no posee el derecho '${requiredRight}'.`,
        ),
      );
    }

    return next();
  };
}
