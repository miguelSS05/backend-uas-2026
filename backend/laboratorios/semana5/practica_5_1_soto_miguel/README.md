# Práctica 5.1 — Servidor Express Modular OOP, Auditoría de Latencia y Errores IETF RFC 7807

Servidor backend en **Node.js v20 LTS + Express.js + TypeScript estricto (ESM)** con clase orientada a objetos `ExpressServer`, auditoría de latencia en nanosegundos (`process.hrtime.bigint()`), jerarquía de errores tipados (`AppError`) y manejador global de 4 parámetros conforme a **IETF RFC 7807**.

## Estructura del proyecto

```text
practica_5_1_soto_miguel/
├── src/
│   ├── config/
│   │   └── env.ts                               # Variables de entorno tipadas (PORT, HOST, NODE_ENV)
│   ├── errors/
│   │   ├── app-error.ts                         # Clase base abstracta AppError
│   │   ├── not-found.error.ts                   # NotFoundError (HTTP 404)
│   │   ├── validation.error.ts                  # ValidationError (HTTP 400 + invalidParams)
│   │   ├── unauthorized.error.ts                # UnauthorizedError (HTTP 401)
│   │   └── index.ts
│   ├── middlewares/
│   │   ├── request-logger.middleware.ts         # Auditoría de latencia con process.hrtime.bigint()
│   │   ├── async-handler.middleware.ts          # Wrapper asíncrono para promesas rechazadas
│   │   └── error-handler.middleware.ts          # Manejador global RFC 7807 (4 parámetros) + 404
│   ├── routes/
│   │   └── test.routes.ts                       # Endpoints de verificación del pipeline
│   ├── server.ts                                # Clase ExpressServer (3 fases deterministas)
│   ├── main.ts                                  # Punto de entrada y señales del proceso
│   └── test-suite.ts                            # Suite automatizada de verificación
├── .env.example
├── package.json
└── tsconfig.json
```

## Instalación y ejecución

```bash
npm install

# Ejecutar suite automatizada de verificación (compila y prueba los 8 escenarios)
npm test

# Modo desarrollo con recarga automática
npm run dev

# Compilación y arranque en producción
npm run build
NODE_ENV=production npm start
```

## Endpoints de verificación

- `GET /api/v1/test-success` → `200 OK` (valida el log de latencia `process.hrtime.bigint()`).
- `GET /api/v1/test-error-sync` → `404 Not Found` (`NotFoundError` en formato `application/problem+json` RFC 7807).
- `GET /api/v1/test-error-async` → `500 Internal Server Error` (promesa rechazada capturada con `asyncHandler`, ocultando el mensaje interno cuando `NODE_ENV=production`).
- `GET /api/v1/test-validation` → `400 Bad Request` (`ValidationError` con `invalidParams`).
- `GET /api/v1/test-unauthorized` → `401 Unauthorized` (`UnauthorizedError`).
