export const ERROR_TYPE_BASE_URI = 'https://api.pms.uas.edu.mx/errors';

/**
 * Clase base abstracta para toda la jerarquía de errores de dominio.
 * Distingue errores operacionales previstos (isOperational = true) de fallos
 * imprevistos de infraestructura (isOperational = false).
 */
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

    // Restaura la cadena de prototipos al extender clases nativas en ES2022/TS
    Object.setPrototypeOf(this, new.target.prototype);
    Error.captureStackTrace?.(this, new.target);
  }
}
