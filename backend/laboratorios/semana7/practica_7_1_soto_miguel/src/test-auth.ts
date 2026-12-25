import 'reflect-metadata';
import 'dotenv/config';
import type { AddressInfo } from 'node:net';
import jwt from 'jsonwebtoken';
import { AppDataSource } from './database/data-source.js';
import { seedDatabase, SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD } from './database/seed.js';
import { ExpressServer } from './server.js';

async function runAuthTests(): Promise<void> {
  await AppDataSource.initialize();
  await seedDatabase();

  const server = new ExpressServer(AppDataSource, { port: 0, host: '127.0.0.1' });
  const httpServer = await server.start();
  const { port } = httpServer.address() as AddressInfo;
  const loginUrl = `http://127.0.0.1:${port}/api/v1/auth/login`;

  const postLogin = async (payload: unknown) => {
    const res = await fetch(loginUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return {
      status: res.status,
      contentType: res.headers.get('content-type'),
      body: (await res.json()) as Record<string, unknown>,
    };
  };

  try {
    console.log('\n=== ESCENARIO 1: Login Exitoso (HTTP 200 OK) ===');
    const ok = await postLogin({ email: SEED_ADMIN_EMAIL, password: SEED_ADMIN_PASSWORD });
    console.log(`HTTP ${ok.status} | Content-Type: ${ok.contentType}`);
    console.log(JSON.stringify(ok.body, null, 2));

    const token = ok.body.accessToken as string;
    const decoded = jwt.verify(token, process.env.JWT_SECRET as string);
    console.log('\nClaims JWT verificados (equivalente a jwt.io):');
    console.log(JSON.stringify(decoded, null, 2));

    const userObj = ok.body.user as Record<string, unknown>;
    console.log('¿Campo password ausente en user?:', !('password' in userObj));

    console.log('\n=== ESCENARIO 2: Contraseña Incorrecta (HTTP 401 RFC 7807) ===');
    const badPass = await postLogin({ email: SEED_ADMIN_EMAIL, password: 'PasswordErroneo!' });
    console.log(`HTTP ${badPass.status} | Content-Type: ${badPass.contentType}`);
    console.log(JSON.stringify(badPass.body, null, 2));

    console.log('\n=== ESCENARIO 3: Correo Inexistente (HTTP 401 RFC 7807 — sin enumeración) ===');
    const badEmail = await postLogin({ email: 'noexiste@uas.edu.mx', password: 'Cualquiera123!' });
    console.log(`HTTP ${badEmail.status} | Content-Type: ${badEmail.contentType}`);
    console.log(JSON.stringify(badEmail.body, null, 2));
  } finally {
    await server.stop();
    await AppDataSource.destroy();
  }
}

runAuthTests().catch((err: unknown) => {
  console.error(err);
  process.exitCode = 1;
});
