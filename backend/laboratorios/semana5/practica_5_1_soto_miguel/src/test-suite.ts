import type { AddressInfo } from 'node:net';
import { ExpressServer } from './server.js';

async function runVerificationSuite(): Promise<void> {
  const server = new ExpressServer({ port: 0, host: '127.0.0.1' });
  const httpServer = await server.start();
  const { port } = httpServer.address() as AddressInfo;
  const baseUrl = `http://127.0.0.1:${port}`;

  const hit = async (label: string, path: string): Promise<void> => {
    console.log(`\n=== ${label} ===`);
    const res = await fetch(`${baseUrl}${path}`);
    const contentType = res.headers.get('content-type');
    const body = await res.json();
    console.log(`HTTP ${res.status} | Content-Type: ${contentType}`);
    console.log(JSON.stringify(body, null, 2));
  };

  try {
    await hit('1. GET /api/v1/test-success (200 OK + auditoría de latencia)', '/api/v1/test-success');
    await hit('2. GET /api/v1/test-error-sync (404 NotFoundError RFC 7807)', '/api/v1/test-error-sync');
    await hit('3. GET /api/v1/test-error-async en development (500 capturado vía asyncHandler)', '/api/v1/test-error-async');

    // Verificar ocultamiento del mensaje interno en producción
    process.env.NODE_ENV = 'production';
    await hit('4. GET /api/v1/test-error-async en production (500 con detalle redactado)', '/api/v1/test-error-async');
    process.env.NODE_ENV = 'development';

    await hit('5. GET /api/v1/test-validation (400 ValidationError con invalidParams)', '/api/v1/test-validation');
    await hit('6. GET /api/v1/test-unauthorized (401 UnauthorizedError)', '/api/v1/test-unauthorized');
    await hit('7. GET /api/v1/projects/999 (404 ruta inexistente vía notFoundHandler)', '/api/v1/projects/999');

    // Confirmar que el servidor sigue vivo tras el error asíncrono 500
    await hit('8. Verificación de supervivencia del proceso (200 OK tras error 500)', '/api/v1/test-success');
  } finally {
    await server.stop();
  }
}

runVerificationSuite().catch((err: unknown) => {
  console.error(err);
  process.exitCode = 1;
});
