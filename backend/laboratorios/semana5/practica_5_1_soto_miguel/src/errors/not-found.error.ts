import { AppError, ERROR_TYPE_BASE_URI } from './app-error.js';

/**
 * Error operacional HTTP 404 para entidades o recursos no localizados.
 */
export class NotFoundError extends AppError {
  constructor(detail: string = 'El recurso solicitado no existe en el sistema.') {
    super(
      detail,
      404,
      'Recurso No Encontrado',
      `${ERROR_TYPE_BASE_URI}/not-found`,
      true
    );
  }
}
