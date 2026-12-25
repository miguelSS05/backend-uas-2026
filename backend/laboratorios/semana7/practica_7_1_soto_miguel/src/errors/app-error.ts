export const ERROR_TYPE_BASE_URI = 'https://api.pms.uas.edu.mx/errors';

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
    isOperational: boolean = true
  ) {
    super(message);
    this.name = new.target.name;
    this.statusCode = statusCode;
    this.title = title;
    this.type = type;
    this.isOperational = isOperational;
    Object.setPrototypeOf(this, new.target.prototype);
    Error.captureStackTrace?.(this, new.target);
  }
}

export class NotFoundError extends AppError {
  constructor(detail: string = 'El recurso solicitado no existe en el sistema.') {
    super(detail, 404, 'Recurso No Encontrado', `${ERROR_TYPE_BASE_URI}/not-found`, true);
  }
}

export class UnauthorizedError extends AppError {
  constructor(detail: string = 'Credenciales de acceso inválidas') {
    super(detail, 401, 'Unauthorized', `${ERROR_TYPE_BASE_URI}/unauthorized`, true);
  }
}

export interface IInvalidParam {
  readonly field: string;
  readonly issue: string;
}

export class ValidationError extends AppError {
  public readonly invalidParams: readonly IInvalidParam[];

  constructor(invalidParams: readonly IInvalidParam[], detail?: string) {
    const count = invalidParams.length;
    const msg =
      detail ??
      (count === 1
        ? 'El payload enviado contiene 1 error de validación de esquema.'
        : `El payload enviado contiene ${count} errores de validación de esquema.`);
    super(msg, 422, 'Unprocessable Entity', `${ERROR_TYPE_BASE_URI}/validation-failed`, true);
    this.invalidParams = invalidParams;
  }
}
