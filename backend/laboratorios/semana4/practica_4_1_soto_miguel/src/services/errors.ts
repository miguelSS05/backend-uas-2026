/**
 * Excepciones puras de dominio (totalmente agnósticas de Express/HTTP).
 * La capa de middlewares las traduce al código de estado HTTP correspondiente.
 */
export class DomainError extends Error {
  public readonly code: string;
  public readonly statusCode: number;

  constructor(message: string, code: string, statusCode: number) {
    super(message);
    this.name = new.target.name;
    this.code = code;
    this.statusCode = statusCode;
  }
}

export class NotFoundError extends DomainError {
  constructor(resource: string, identifier: string | number) {
    super(`${resource} con identificador "${identifier}" no fue encontrado.`, 'RESOURCE_NOT_FOUND', 404);
  }
}

export class ValidationError extends DomainError {
  constructor(message: string) {
    super(message, 'VALIDATION_ERROR', 422);
  }
}
