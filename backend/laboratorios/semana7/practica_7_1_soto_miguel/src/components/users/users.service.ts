import jwt, { type SignOptions } from 'jsonwebtoken';
import type { DataSource, Repository } from 'typeorm';
import { User } from './user.entity.js';
import { CipherUtil } from '../../utils/cipher.util.js';
import { UnauthorizedError } from '../../errors/app-error.js';

export interface LoginDTO {
  readonly email: string;
  readonly password: string;
}

export interface IJwtPayload {
  readonly sub: string;
  readonly email: string;
  readonly role: string;
  readonly iss: string;
  readonly aud: string;
}

export interface IAuthenticatedUser {
  readonly id: string;
  readonly email: string;
  readonly firstName: string;
  readonly lastName: string;
  readonly role: string;
}

export interface ILoginResponse {
  readonly accessToken: string;
  readonly tokenType: 'Bearer';
  readonly expiresIn: string;
  readonly user: IAuthenticatedUser;
}

/**
 * Hash bcrypt ficticio (10 rondas) utilizado cuando el correo no existe,
 * manteniendo un tiempo de respuesta constante frente a ataques de enumeración.
 */
const DUMMY_BCRYPT_HASH =
  '$2b$10$CwTycUXWue0Thq9StjUM0uJ8h7Z3k7q6fN2K0n4p8b1v3x5z7y9aK';

export class UserService {
  private readonly userRepository: Repository<User>;

  constructor(dataSource: DataSource) {
    this.userRepository = dataSource.getRepository(User);
  }

  /**
   * Autentica a un usuario por email y contraseña, emite un JWT firmado con HS256
   * válido por 2h y retorna los datos públicos del usuario (sin el campo password).
   */
  public async signIn(dto: LoginDTO): Promise<ILoginResponse> {
    const normalizedEmail = dto.email.trim().toLowerCase();

    // Consulta al usuario cargando explícitamente la relación role y el hash password
    const user = await this.userRepository
      .createQueryBuilder('user')
      .innerJoinAndSelect('user.role', 'role')
      .addSelect('user.password')
      .where('LOWER(user.email) = :email', { email: normalizedEmail })
      .getOne();

    const hashToCompare = user ? user.password : DUMMY_BCRYPT_HASH;
    const isPasswordValid = await CipherUtil.comparePassword(dto.password, hashToCompare);

    // Jamás revelar si el dato incorrecto fue el email o la contraseña
    if (!user || !isPasswordValid) {
      throw new UnauthorizedError('Credenciales de acceso inválidas');
    }

    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret || jwtSecret.trim().length < 16) {
      throw new Error('Configuración faltante o insegura: la variable JWT_SECRET debe estar definida.');
    }

    const expiresIn = (process.env.JWT_EXPIRES_IN ?? '2h') as SignOptions['expiresIn'];

    const payload: IJwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role.name,
      iss: 'pms-backend-uas',
      aud: 'pms-frontend-client',
    };

    const accessToken = jwt.sign(payload, jwtSecret, { expiresIn });

    return {
      accessToken,
      tokenType: 'Bearer',
      expiresIn: String(expiresIn),
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role.name,
      },
    };
  }
}
