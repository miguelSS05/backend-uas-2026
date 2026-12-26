import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { app } from './app.js';

interface IOpenApiDoc {
  openapi: string;
  info: { title: string; version: string };
  components: {
    securitySchemes: Record<string, unknown>;
    schemas: Record<string, unknown>;
  };
  paths: Record<string, Record<string, { responses: Record<string, unknown> }>>;
}

async function runSuite(): Promise<void> {
  const server = await new Promise<ReturnType<typeof app.listen>>((resolve) => {
    const srv = app.listen(0, () => resolve(srv));
  });
  const { port } = server.address() as AddressInfo;
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    // 1. Verificar /api/docs.json (OpenAPI 3.0.3)
    const specRes = await fetch(`${baseUrl}/api/docs.json`);
    assert.equal(specRes.status, 200);
    const spec = (await specRes.json()) as IOpenApiDoc;
    assert.equal(spec.openapi, '3.0.3');
    assert.equal(spec.info.title, 'API de Gestión Hotelera (PMS) - UAS FIM');
    assert.ok(spec.components.securitySchemes.BearerAuth, 'Falta securityScheme BearerAuth');
    assert.ok(spec.components.schemas.ErrorRFC7807, 'Falta schema ErrorRFC7807');
    assert.ok(spec.paths['/auth/login']?.post, 'Falta documentación de POST /auth/login');
    assert.ok(spec.paths['/rooms']?.get?.responses['200'], 'Falta 200 en GET /rooms');
    assert.ok(spec.paths['/rooms']?.post?.responses['201'], 'Falta 201 en POST /rooms');
    assert.ok(spec.paths['/rooms']?.post?.responses['401'], 'Falta 401 en POST /rooms');
    assert.ok(spec.paths['/rooms']?.post?.responses['403'], 'Falta 403 en POST /rooms');
    assert.ok(spec.paths['/rooms']?.post?.responses['422'], 'Falta 422 en POST /rooms');
    console.log('✓ 1. GET /api/docs.json retorna especificación OpenAPI 3.0.3 completa (BearerAuth + ErrorRFC7807 + rutas)');

    // 2. Verificar /api/docs (Swagger UI HTML)
    const uiRes = await fetch(`${baseUrl}/api/docs/`);
    assert.equal(uiRes.status, 200);
    const html = await uiRes.text();
    assert.match(html, /swagger-ui/i);
    console.log('✓ 2. GET /api/docs sirve interfaz interactiva Swagger UI (200 OK)');

    // 3. Flujo en vivo: POST /api/v1/auth/login → Bearer token → POST /api/v1/rooms (201)
    const loginRes = await fetch(`${baseUrl}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@uas.edu.mx', password: 'Admin1234!' }),
    });
    assert.equal(loginRes.status, 200);
    const { accessToken } = (await loginRes.json()) as { accessToken: string };
    console.log('✓ 3. POST /api/v1/auth/login emite Bearer JWT (200 OK)');

    const createRes = await fetch(`${baseUrl}/api/v1/rooms`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        number: '305A',
        type: 'SUITE',
        pricePerNight: 2450.5,
        capacity: 4,
        hotelId: '550e8400-e29b-41d4-a716-446655440000',
      }),
    });
    assert.equal(createRes.status, 201);
    console.log('✓ 4. POST /api/v1/rooms autenticado con Bearer JWT retorna 201 Created');

    const listRes = await fetch(`${baseUrl}/api/v1/rooms`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    assert.equal(listRes.status, 200);
    console.log('✓ 5. GET /api/v1/rooms autenticado retorna 200 OK con el inventario creado');

    console.log('\nALL 5 OPENAPI 3.0.3 & SWAGGER UI TESTS PASSED!');
  } finally {
    await new Promise<void>((resolve, reject) => server.close((e) => (e ? reject(e) : resolve())));
  }
}

runSuite().catch((err) => {
  console.error('OPENAPI TEST SUITE FAILED:', err);
  process.exit(1);
});
