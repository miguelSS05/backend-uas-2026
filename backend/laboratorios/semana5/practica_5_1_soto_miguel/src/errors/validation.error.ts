import { AppError, ERROR_TYPE_BASE_URI } from './app-error.js';

export interface IValidationDetail {
  readonly field: string;
  readonly issue: string;
}

/**
 * Error operacional HTTP 400 para fallos de validación con arreglo de campos inválidos.
 */
export class ValidationError extends AppError {
  public readonly invalidParams: readonly IValidationDetail[];

  constructor(
    invalidParams: readonly IValidationDetail[],
    detail?: string
  ) {
    const count = invalidParams.length;
    const defaultDetail =
      count === 1
        ? 'La solicitud contiene 1 campo inválido.'
        : `La solicitud contiene ${count} campos inválidos.`;

    super(
      detail ?? defaultDetail,
      400,
      'Error de Validación',
      `${ERROR_TYPE_BASE_URI}/validation-error`,
      true
    );
    this.invalidParams = invalidParams;
  }
}
