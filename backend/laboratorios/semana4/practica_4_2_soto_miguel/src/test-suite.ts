import type { AddressInfo } from 'node:net';
import { createApp } from './app.js';

async function runTests(): Promise<void> {
  const app = createApp();
  const server = app.listen(0);

  const address = server.address() as AddressInfo;
  const baseUrl = `http://127.0.0.1:${address.port}`;

  const postJson = async (endpoint: string, payload: unknown) => {
    const res = await fetch(`${baseUrl}${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return {
      status: res.status,
      contentType: res.headers.get('content-type'),
      body: await res.json(),
    };
  };

  try {
    console.log('=== PRUEBA 1: Type Erasure en endpoint SIN validación (/unsafe) ===');
    const t1 = await postJson('/api/v1/projects/unsafe', {
      title: 12345,
      budget: 'no-es-numero',
      role: 'ADMIN',
      isAdmin: true,
    });
    console.log('Status:', t1.status, '| Content-Type:', t1.contentType);
    console.log(JSON.stringify(t1.body, null, 2));

    console.log('\n=== PRUEBA 2: Payload válido en endpoint protegido (POST /api/v1/projects) ===');
    const t2 = await postJson('/api/v1/projects', {
      title: 'Sistema de Inventario UAS',
      description: 'Módulo REST con validación Zod',
      budget: 18500,
    });
    console.log('Status:', t2.status, '| Content-Type:', t2.contentType);
    console.log(JSON.stringify(t2.body, null, 2));

    console.log('\n=== PRUEBA 3: Errores de esquema con formato IETF RFC 7807 (422) ===');
    const t3 = await postJson('/api/v1/projects', {
      title: 'API',
      budget: -100,
    });
    console.log('Status:', t3.status, '| Content-Type:', t3.contentType);
    console.log(JSON.stringify(t3.body, null, 2));

    console.log('\n=== PRUEBA 4: Mitigación contra Mass Assignment (OWASP API3:2023) con .strict() ===');
    const t4 = await postJson('/api/v1/projects', {
      title: 'Proyecto Legítimo PMS',
      budget: 15000,
      role: 'ADMIN',
      isAdmin: true,
    });
    console.log('Status:', t4.status, '| Content-Type:', t4.contentType);
    console.log(JSON.stringify(t4.body, null, 2));

    console.log('\n=== PRUEBA 5: Validación de req.params (GET /api/v1/projects/abc) ===');
    const res5 = await fetch(`${baseUrl}/api/v1/projects/abc`);
    console.log('Status:', res5.status, '| Content-Type:', res5.headers.get('content-type'));
    console.log(JSON.stringify(await res5.json(), null, 2));

    console.log('\n=== PRUEBA 6: Validación de req.query (GET /api/v1/projects?minBudget=-5&extra=1) ===');
    const res6 = await fetch(`${baseUrl}/api/v1/projects?minBudget=-5&extra=1`);
    console.log('Status:', res6.status, '| Content-Type:', res6.headers.get('content-type'));
    console.log(JSON.stringify(await res6.json(), null, 2));
  } finally {
    server.close();
  }
}

runTests().catch((err: unknown) => {
  console.error(err);
  process.exitCode = 1;
});
