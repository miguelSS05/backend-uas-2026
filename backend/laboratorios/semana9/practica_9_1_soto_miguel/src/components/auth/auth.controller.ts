import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { UnauthorizedError } from '../../errors/app-error.js';

export const LoginSchema = z
  .object({
    email: z.string().email('El email debe tener un formato válido'),
    password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres'),
  })
  .strict();

export type LoginDTO = z.infer<typeof LoginSchema>;

interface ISeededAccount {
  readonly id: string;
  readonly email: string;
  readonly password: string;
  readonly role: string;
  readonly rights: readonly string[];
}

/** Cuentas de prueba sembradas para facilitar las pruebas de Postman/Thunder Client */
const SEEDED_ACCOUNTS: readonly ISeededAccount[] = [
  {
    id: 'e64df269-1be1-4284-ac70-e1428c4cfdfe',
    email: 'admin@uas.edu.mx',
    password: 'Admin1234!',
    role: 'SUPER_ADMIN',
    rights: ['rooms:*', 'reservations:*', 'hotels:*', 'users:*'],
  },
  {
    id: '2a1b3c4d-5e6f-4789-8abc-def012345678',
    email: 'guest@uas.edu.mx',
    password: 'Guest1234!',
    role: 'GUEST',
    rights: ['rooms:read', 'reservations:create', 'reservations:read'],
  },
];

export class AuthController {
  public login = (req: Request, res: Response, next: NextFunction): void => {
    const { email, password } = req.body as LoginDTO;
    const account = SEEDED_ACCOUNTS.find(
      (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password,
    );

    if (!account) {
      return next(new UnauthorizedError('Credenciales de acceso inválidas.'));
    }

    const secret = process.env.JWT_SECRET ?? 'pms_uas_2026_super_secret_key_change_in_prod';
    const expiresIn = (process.env.JWT_EXPIRES_IN ?? '2h') as jwt.SignOptions['expiresIn'];

    const accessToken = jwt.sign(
      {
        sub: account.id,
        email: account.email,
        role: account.role,
        rights: [...account.rights],
      },
      secret,
      {
        algorithm: 'HS256',
        expiresIn,
        issuer: 'pms-backend-uas',
        audience: 'pms-frontend-client',
      },
    );

    res.status(200).json({
      accessToken,
      tokenType: 'Bearer',
      expiresIn,
      user: {
        id: account.id,
        email: account.email,
        role: account.role,
        rights: account.rights,
      },
    });
  };
}
