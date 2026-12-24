import { AppError, ERROR_TYPE_BASE_URI } from './app-error.js';

/**
 * Error operacional HTTP 401 para accesos sin credenciales válidas.
 */
export class UnauthorizedError extends AppError {
  constructor(detail: string = 'Se requieren credenciales válidas para acceder a este recurso.') {
    super(
      detail,
      401,
      'No Autorizado',
      `${ERROR_TYPE_BASE_URI}/unauthorized`,
      true
    );
  }
}
