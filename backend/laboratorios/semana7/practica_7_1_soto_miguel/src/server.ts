import type { Server } from 'node:http';
import express, { type Express, type Request, type Response } from 'express';
import type { DataSource } from 'typeorm';
import { requestLogger } from './middlewares/request-logger.middleware.js';
import { notFoundHandler, errorHandler } from './middlewares/error-handler.middleware.js';
import { createAuthRouter } from './components/auth/auth.routes.js';

export interface IServerOptions {
  readonly port: number;
  readonly host: string;
}

export class ExpressServer {
  private readonly app: Express;
  private readonly options: IServerOptions;
  private readonly dataSource: DataSource;
  private httpServer: Server | null = null;

  constructor(dataSource: DataSource, options?: Partial<IServerOptions>) {
    this.dataSource = dataSource;
    this.options = {
      port: options?.port ?? Number(process.env.PORT ?? 3000),
      host: options?.host ?? process.env.HOST ?? '127.0.0.1',
    };
    this.app = express();

    this.setupInitialMiddlewares();
    this.setupRoutes();
    this.setupErrorHandlers();
  }

  private setupInitialMiddlewares(): void {
    this.app.disable('x-powered-by');
    this.app.use(express.json({ limit: '1mb' }));
    this.app.use(requestLogger);
  }

  private setupRoutes(): void {
    this.app.get('/health', (_req: Request, res: Response) => {
      res.status(200).json({
        status: 'ok',
        database: this.dataSource.isInitialized ? 'connected' : 'disconnected',
        timestamp: new Date().toISOString(),
      });
    });

    this.app.use('/api/v1/auth', createAuthRouter(this.dataSource));
  }

  private setupErrorHandlers(): void {
    this.app.use(notFoundHandler);
    this.app.use(errorHandler);
  }

  public start(): Promise<Server> {
    return new Promise((resolve, reject) => {
      const server = this.app.listen(this.options.port, this.options.host, () => {
        this.httpServer = server;
        const addr = server.address();
        const boundPort = typeof addr === 'object' && addr !== null ? addr.port : this.options.port;
        console.log(`[ExpressServer] Escuchando en http://${this.options.host}:${boundPort}`);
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
