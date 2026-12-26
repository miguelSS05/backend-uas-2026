/**
 * Jerarquía de errores operacionales del dominio PMS (IETF RFC 7807).
 */
export interface IValidationFieldError {
  readonly field: string;
  readonly rule: string;
  readonly message: string;
}

export abstract class AppError extends Error {
  public readonly statusCode: number;
  public readonly title: string;
  public readonly type: string;
  public readonly isOperational: boolean;

  constructor(
    message: string,
    statusCode: number,
    title: string,
    type: string,
    isOperational = true,
  ) {
    super(message);
    this.name = new.target.name;
    this.statusCode = statusCode;
    this.title = title;
    this.type = type;
    this.isOperational = isOperational;
    Object.setPrototypeOf(this, new.target.prototype);
    Error.captureStackTrace(this, this.constructor);
  }
}

export class UnauthorizedError extends AppError {
  constructor(detail = 'Token de autenticación ausente, expirado o inválido.') {
    super(
      detail,
      401,
      'Unauthorized',
      'https://api.pms.uas.edu.mx/errors/unauthorized',
    );
  }
}

export class ForbiddenError extends AppError {
  constructor(detail = 'No cuenta con los derechos suficientes para esta operación.') {
    super(
      detail,
      403,
      'Forbidden',
      'https://api.pms.uas.edu.mx/errors/forbidden',
    );
  }
}

export class NotFoundError extends AppError {
  constructor(detail = 'El recurso solicitado no existe en el sistema.') {
    super(
      detail,
      404,
      'Not Found',
      'https://api.pms.uas.edu.mx/errors/not-found',
    );
  }
}

export class UnprocessableEntityError extends AppError {
  public readonly errors: readonly IValidationFieldError[];

  constructor(detail: string, errors: readonly IValidationFieldError[]) {
    super(
      detail,
      422,
      'Unprocessable Content',
      'https://api.pms.uas.edu.mx/errors/validation-failed',
    );
    this.errors = errors;
  }
}
