import type { Server } from 'node:http';
import express, { type Express } from 'express';
import { loadEnvConfig, type IEnvConfig } from './config/env.js';
import { requestLogger } from './middlewares/request-logger.middleware.js';
import { notFoundHandler, errorHandler } from './middlewares/error-handler.middleware.js';
import { testRouter } from './routes/test.routes.js';

/**
 * Clase modular orientada a objetos que encapsula la instancia de Express.
 * Construye el pipeline en tres fases estrictas y deterministas:
 *   Fase 1: Middlewares Globales Iniciales (parsers y auditoría de latencia)
 *   Fase 2: Rutas de la Aplicación (/api/v1/...)
 *   Fase 3: Manejadores de Errores Finales (404 + captura global RFC 7807 de 4 parámetros)
 */
export class ExpressServer {
  private readonly app: Express;
  private readonly config: IEnvConfig;
  private httpServer: Server | null = null;

  constructor(overrides?: Partial<IEnvConfig>) {
    this.config = {
      ...loadEnvConfig(),
      ...overrides,
    };
    this.app = express();

    // Pipeline determinista en tres fases estrictas
    this.setupInitialMiddlewares();
    this.setupRoutes();
    this.setupErrorHandlers();
  }

  /** Fase 1: Middlewares Globales Iniciales */
  private setupInitialMiddlewares(): void {
    this.app.disable('x-powered-by');
    this.app.use(express.json({ limit: '1mb' }));
    this.app.use(requestLogger);
  }

  /** Fase 2: Rutas de la Aplicación */
  private setupRoutes(): void {
    this.app.use('/api/v1', testRouter);
  }

  /** Fase 3: Manejadores de Errores Finales */
  private setupErrorHandlers(): void {
    this.app.use(notFoundHandler);
    this.app.use(errorHandler);
  }

  public getApp(): Express {
    return this.app;
  }

  public getConfig(): IEnvConfig {
    return this.config;
  }

  public start(): Promise<Server> {
    return new Promise((resolve, reject) => {
      const server = this.app.listen(this.config.port, this.config.host, () => {
        this.httpServer = server;
        const addr = server.address();
        const boundPort = typeof addr === 'object' && addr !== null ? addr.port : this.config.port;
        console.log(
          `[ExpressServer] Escuchando en http://${this.config.host}:${boundPort} (NODE_ENV=${this.config.nodeEnv})`
        );
        resolve(server);
      });

      server.on('error', reject);
    });
  }

  public stop(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.httpServer) {
        resolve();
        return;
      }

      this.httpServer.close((err) => {
        if (err) {
          reject(err);
          return;
        }
        this.httpServer = null;
        resolve();
      });
    });
  }
}
