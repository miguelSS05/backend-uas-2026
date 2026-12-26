import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { UnauthorizedError } from '../errors/app-error.js';

export interface IAuthenticatedUser {
  readonly sub: string;
  readonly email: string;
  readonly role: string;
  readonly rights: readonly string[];
}

declare global {
  namespace Express {
    interface Request {
      user?: IAuthenticatedUser;
    }
  }
}

/**
 * Middleware de autenticación JWT (AuthN).
 * Valida la cabecera `Authorization: Bearer <token>`, verifica la firma HS256
 * y adjunta la identidad y derechos del sujeto en `req.user`.
 */
export function authenticateJWT(req: Request, _res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new UnauthorizedError('Cabecera Authorization Bearer ausente o malformada.'));
  }

  const token = authHeader.slice('Bearer '.length).trim();
  const secret = process.env.JWT_SECRET ?? 'pms_uas_2026_super_secret_key_change_in_prod';

  try {
    const decoded = jwt.verify(token, secret, {
      issuer: 'pms-backend-uas',
      audience: 'pms-frontend-client',
    }) as jwt.JwtPayload & Partial<IAuthenticatedUser>;

    if (!decoded.sub || !decoded.email || !decoded.role || !Array.isArray(decoded.rights)) {
      return next(new UnauthorizedError('El token JWT carece de claims de identidad requeridos.'));
    }

    req.user = {
      sub: decoded.sub,
      email: decoded.email,
      role: decoded.role,
      rights: decoded.rights,
    };
    return next();
  } catch {
    return next(new UnauthorizedError('Token JWT inválido o expirado.'));
  }
}
