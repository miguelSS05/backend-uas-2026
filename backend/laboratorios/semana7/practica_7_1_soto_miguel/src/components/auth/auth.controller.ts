import type { Request, Response } from 'express';
import type { LoginDTO, UserService } from '../users/users.service.js';
import { asyncHandler } from '../../middlewares/async-handler.middleware.js';

export class AuthController {
  constructor(private readonly userService: UserService) {}

  /**
   * POST /api/v1/auth/login
   * Valida credenciales y retorna accessToken (Bearer), expiresIn y perfil sin password.
   */
  public readonly login = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const credentials = req.body as LoginDTO;
    const authResult = await this.userService.signIn(credentials);
    res.status(200).json(authResult);
  });
}
