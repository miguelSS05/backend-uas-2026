# Práctica 7.1 — Autenticación Segura con `bcrypt` (CipherUtil), JWT y RFC 7807

Implementación del flujo de inicio de sesión del sistema PMS integrando:
- **Criptografía:** `CipherUtil` (`src/utils/cipher.util.ts`) con `bcrypt.genSalt(10)` y `bcrypt.compare` resistente a *Timing Attacks*.
- **Emisión JWT:** `UserService.signIn` (`src/components/users/users.service.ts`) firmando con `JWT_SECRET`, expiración `2h` y claims `sub`, `email`, `role`, `iss: "pms-backend-uas"`, `aud: "pms-frontend-client"`.
- **Persistencia:** TypeORM + PostgreSQL 16 en Docker con sembrado idempotente del administrador `admin@uas.edu.mx`.
- **Pipeline y Errores:** `ExpressServer`, `requestLogger` (`process.hrtime.bigint()`), validación Zod `.strict()` y manejador global **IETF RFC 7807** (`401 Unauthorized` sin revelar si falló el email o el password).

## Puesta en marcha

```bash
cd semana7/practica_7_1_soto_miguel

# 1. Instalar dependencias (incluye bcrypt, jsonwebtoken y sus @types)
npm install

# 2. Levantar PostgreSQL en Docker (omítelo si el contenedor pms_uas_postgres de la 6.1 ya está activo)
docker compose up -d

# 3. Iniciar servidor (crea tablas y siembra admin@uas.edu.mx automáticamente)
npm run dev
```

## Credenciales sembradas para Postman / Thunder Client

- **Endpoint:** `POST http://127.0.0.1:3000/api/v1/auth/login`
- **Email:** `admin@uas.edu.mx`
- **Password:** `Admin1234!`

### Escenario Exitoso (`200 OK`)

```bash
curl -i -X POST http://127.0.0.1:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@uas.edu.mx","password":"Admin1234!"}'
```

Copia el `accessToken` retornado en [jwt.io](https://jwt.io) para inspeccionar los claims `sub`, `email`, `role`, `iss`, `aud`, `iat` y `exp`.

### Escenario Fallido (`401 Unauthorized` — RFC 7807)

```bash
curl -i -X POST http://127.0.0.1:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@uas.edu.mx","password":"ClaveIncorrecta"}'
```

### Suite automatizada (requiere PostgreSQL activo)

```bash
npm test
```
