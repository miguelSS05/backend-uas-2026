# Práctica 8.1 — Validación Estricta con Zod, Mass Assignment y RFC 7807 (PMS)

**Estudiante:** Miguel Soto  
**Semana:** 8 · Actividad 8.1  
**Stack:** Node.js (ESM), Express 4, TypeScript estricto, Zod v3 (`.strict()`), JWT + RBAC (`hasPermission`) e IETF RFC 7807.

## Ejecución rápida

```bash
cd semana8/practica_8_1_soto_miguel
npm install
npm run dev
```

Ejecutar la batería automatizada de pruebas (7 escenarios):

```bash
npm test
```

## Endpoints disponibles

| Método | Ruta | Pipeline de Seguridad | Descripción |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/health` | Público | Estado de salud del servidor |
| `POST` | `/api/v1/auth/login` | `validateSchema(LoginSchema)` | Emite JWT Bearer (`admin@uas.edu.mx` / `Admin1234!` o `guest@uas.edu.mx` / `Guest1234!`) |
| `POST` | `/api/v1/rooms` | `authenticateJWT` → `authorizeRight('rooms:create')` → `validateSchema(CreateRoomSchema, 'body')` | Crea una habitación con validación estricta y protección contra Mass Assignment |
| `GET` | `/api/v1/rooms` | `authenticateJWT` → `authorizeRight('rooms:read')` | Lista habitaciones creadas |
| `POST` | `/api/v1/reservations` | `authenticateJWT` → `authorizeRight('reservations:create')` → `validateSchema(CreateReservationSchema, 'body')` | Crea reservación con `.strict()` y validación cruzada `checkOutDate > checkInDate` |
