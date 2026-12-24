import 'dotenv/config';
import { ExpressServer } from './server.js';

async function bootstrap(): Promise<void> {
  const server = new ExpressServer();
  await server.start();

  const gracefulShutdown = async (signal: string): Promise<void> => {
    console.log(`\n[ExpressServer] Señal ${signal} recibida. Cerrando conexiones activas...`);
    try {
      await server.stop();
      console.log('[ExpressServer] Servidor detenido ordenadamente.');
      process.exit(0);
    } catch (error: unknown) {
      console.error('[ExpressServer] Error al cerrar el servidor:', error);
      process.exit(1);
    }
  };

  process.on('SIGINT', () => {
    void gracefulShutdown('SIGINT');
  });

  process.on('SIGTERM', () => {
    void gracefulShutdown('SIGTERM');
  });

  // Red de seguridad final para promesas rechazadas o excepciones fuera del pipeline HTTP
  process.on('unhandledRejection', (reason: unknown) => {
    console.error('[PROCESS] Unhandled Promise Rejection detectado:', reason);
  });

  process.on('uncaughtException', (error: Error) => {
    console.error('[PROCESS] Uncaught Exception crítico:', error);
    void gracefulShutdown('uncaughtException');
  });
}

bootstrap().catch((error: unknown) => {
  console.error('[BOOTSTRAP] Error fatal al inicializar ExpressServer:', error);
  process.exit(1);
});
