import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { ExpressServer } from './server.js';

async function runSuite(): Promise<void> {
  const server = new ExpressServer(0); // Puerto efímero libre
  const httpServer = await server.start();
  const { port } = httpServer.address() as AddressInfo;
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    // 1. Login SUPER_ADMIN
    const loginRes = await fetch(`${baseUrl}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@uas.edu.mx', password: 'Admin1234!' }),
    });
    assert.equal(loginRes.status, 200);
    const { accessToken: adminToken } = (await loginRes.json()) as { accessToken: string };
    assert.ok(adminToken.length > 20);
    console.log('✓ 1. Login SUPER_ADMIN (200 OK) y emisión de JWT');

    // 2. Login GUEST
    const guestRes = await fetch(`${baseUrl}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'guest@uas.edu.mx', password: 'Guest1234!' }),
    });
    const { accessToken: guestToken } = (await guestRes.json()) as { accessToken: string };

    // 3. Sin JWT → 401 Unauthorized
    const noAuthRes = await fetch(`${baseUrl}/api/v1/rooms`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    assert.equal(noAuthRes.status, 401);
    console.log('✓ 2. Petición sin token rechazada por authenticateJWT (401)');

    // 4. GUEST intentando crear habitación → 403 Forbidden (antes de Zod)
    const forbidRes = await fetch(`${baseUrl}/api/v1/rooms`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${guestToken}`,
      },
      body: JSON.stringify({}),
    });
    assert.equal(forbidRes.status, 403);
    console.log('✓ 3. Rol GUEST sin derecho rooms:create rechazado por authorizeRight (403)');

    // 5. Caso Válido POST /api/v1/rooms → 201 Created
    const validRoomRes = await fetch(`${baseUrl}/api/v1/rooms`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        number: '305A',
        type: 'SUITE',
        pricePerNight: 2450.5,
        capacity: 4,
        hotelId: '550e8400-e29b-41d4-a716-446655440000',
      }),
    });
    assert.equal(validRoomRes.status, 201);
    const validRoomBody = (await validRoomRes.json()) as {
      data: Record<string, unknown>;
      validatedKeys: string[];
    };
    assert.deepEqual(validRoomBody.validatedKeys.sort(), [
      'capacity',
      'hotelId',
      'number',
      'pricePerNight',
      'type',
    ]);
    console.log('✓ 4. POST /api/v1/rooms válido → 201 Created con solo las 5 propiedades tipadas');

    // 6. Caso Tipos Incorrectos → 422 RFC 7807
    const badTypesRes = await fetch(`${baseUrl}/api/v1/rooms`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        number: '',
        type: 'PENTHOUSE',
        pricePerNight: -100,
        capacity: 25,
        hotelId: 'no-es-uuid',
      }),
    });
    assert.equal(badTypesRes.status, 422);
    const badTypesBody = (await badTypesRes.json()) as {
      status: number;
      title: string;
      errors: Array<{ field: string; rule: string; message: string }>;
    };
    assert.equal(badTypesBody.status, 422);
    assert.equal(badTypesBody.title, 'Unprocessable Content');
    assert.equal(badTypesBody.errors.length, 5);
    console.log('✓ 5. POST /api/v1/rooms con tipos/rangos inválidos → 422 RFC 7807 (5 errores detallados)');

    // 7. Caso Ataque Mass Assignment → 422 RFC 7807 ('Unrecognized key(s) in object')
    const massAssignRes = await fetch(`${baseUrl}/api/v1/rooms`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        number: '401',
        type: 'DELUXE',
        pricePerNight: 1850,
        capacity: 2,
        hotelId: '550e8400-e29b-41d4-a716-446655440000',
        id: '11111111-1111-1111-1111-111111111111',
        isAdmin: true,
      }),
    });
    assert.equal(massAssignRes.status, 422);
    const massAssignBody = (await massAssignRes.json()) as {
      errors: Array<{ field: string; rule: string; message: string }>;
    };
    assert.equal(massAssignBody.errors[0]?.rule, 'unrecognized_keys');
    assert.match(massAssignBody.errors[0]?.message ?? '', /Unrecognized key\(s\) in object/);
    console.log(
      `✓ 6. Ataque Mass Assignment bloqueado (422): ${massAssignBody.errors[0]?.message}`,
    );

    // 8. CreateReservationSchema (.strict + .refine fechas)
    const badReservationRes = await fetch(`${baseUrl}/api/v1/reservations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${guestToken}`,
      },
      body: JSON.stringify({
        roomId: '550e8400-e29b-41d4-a716-446655440001',
        guestId: '2a1b3c4d-5e6f-4789-8abc-def012345678',
        checkInDate: '2026-11-15T15:00:00.000Z',
        checkOutDate: '2026-11-12T12:00:00.000Z',
        guestsCount: 2,
        totalPrice: 0,
      }),
    });
    assert.equal(badReservationRes.status, 422);
    console.log('✓ 7. POST /api/v1/reservations con fechas invertidas y campo espurio → 422 RFC 7807');

    console.log('\nALL 7 VALIDATION & SECURITY TESTS PASSED!');
  } finally {
    await server.stop();
  }
}

runSuite().catch((err) => {
  console.error('TEST SUITE FAILED:', err);
  process.exit(1);
});
