import express, { type Application, type Request, type Response, type NextFunction } from 'express';
import type { Server } from 'node:http';
import { requestLogger } from './middlewares/request-logger.middleware.js';
import { errorHandler } from './middlewares/error-handler.middleware.js';
import { NotFoundError } from './errors/app-error.js';
import { createAuthRouter } from './components/auth/auth.routes.js';
import { createRoomsRouter } from './components/rooms/rooms.routes.js';
import { createReservationsRouter } from './components/reservations/reservations.routes.js';

/**
 * Servidor modular orientado a objetos del Sistema PMS (Actividad 8.1).
 * Pipeline determinista en 3 fases:
 *  1. Middlewares globales iniciales (express.json, requestLogger)
 *  2. Rutas de negocio protegidas por authenticateJWT → authorizeRight → validateSchema
 *  3. Manejadores finales (404 NotFoundError + errorHandler RFC 7807)
 */
export class ExpressServer {
  public readonly app: Application;
  public readonly port: number;
  private httpServer: Server | null = null;

  constructor(port?: number) {
    this.app = express();
    this.port = port ?? Number(process.env.PORT ?? 3000);

    this.configureGlobalMiddlewares();
    this.configureRoutes();
    this.configureErrorHandlers();
  }

  private configureGlobalMiddlewares(): void {
    this.app.disable('x-powered-by');
    this.app.use(express.json({ limit: '100kb' }));
    this.app.use(requestLogger);
  }

  private configureRoutes(): void {
    this.app.get('/api/v1/health', (_req: Request, res: Response) => {
      res.status(200).json({
        status: 'UP',
        service: 'pms-backend-zod-validation',
        timestamp: new Date().toISOString(),
      });
    });

    this.app.use('/api/v1/auth', createAuthRouter());
    this.app.use('/api/v1/rooms', createRoomsRouter());
    this.app.use('/api/v1/reservations', createReservationsRouter());
  }

  private configureErrorHandlers(): void {
    this.app.use((req: Request, _res: Response, next: NextFunction) => {
      next(new NotFoundError(`La ruta '${req.method} ${req.originalUrl}' no existe en la API.`));
    });

    this.app.use(errorHandler);
  }

  public start(): Promise<Server> {
    return new Promise((resolve) => {
      this.httpServer = this.app.listen(this.port, () => {
        console.log(`[PMS Server] Escuchando en http://127.0.0.1:${this.port}`);
        resolve(this.httpServer!);
      });
    });
  }

  public stop(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.httpServer) return resolve();
      this.httpServer.close((err) => (err ? reject(err) : resolve()));
    });
  }
}
