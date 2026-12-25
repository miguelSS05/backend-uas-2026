import 'reflect-metadata';
import 'dotenv/config';
import { AppDataSource } from './database/data-source.js';
import { seedDatabase } from './database/seed.js';
import { ExpressServer } from './server.js';

async function bootstrap(): Promise<void> {
  await AppDataSource.initialize();
  console.log('[TypeORM] Conexión a PostgreSQL establecida.');

  // Sembrado idempotente de roles base y admin@uas.edu.mx
  await seedDatabase();

  const server = new ExpressServer(AppDataSource);
  await server.start();

  const shutdown = async (signal: string): Promise<void> => {
    console.log(`\n[Shutdown] Señal ${signal} recibida. Cerrando servidor y PostgreSQL...`);
    await server.stop();
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
    process.exit(0);
  };

  process.on('SIGINT', () => {
    void shutdown('SIGINT');
  });
  process.on('SIGTERM', () => {
    void shutdown('SIGTERM');
  });
}

bootstrap().catch((error: unknown) => {
  console.error('[FATAL] Error al inicializar la aplicación:', error);
  process.exit(1);
});
