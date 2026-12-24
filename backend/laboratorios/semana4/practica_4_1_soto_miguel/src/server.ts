import 'dotenv/config';
import { app } from '@/app.js';

const PORT = Number(process.env.PORT ?? 3000);
const HOST = process.env.HOST ?? '127.0.0.1';

const server = app.listen(PORT, HOST, () => {
  console.log(`Servidor Express (TS ESM) escuchando en http://${HOST}:${PORT}`);
  console.log(`Health check disponible en http://${HOST}:${PORT}/health`);
});

function shutdown(signal: string): void {
  console.log(`\nSeñal ${signal} recibida. Cerrando servidor TCP ordenadamente...`);
  server.close(() => {
    console.log('Servidor cerrado correctamente.');
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
