# Práctica 4.1 — Arquitectura en Capas Desacopladas (Express + TypeScript ESM)

Proyecto base modular en **Node.js v20 LTS + TypeScript estricto (ESM)** con **path aliases** (`@/*`, `@dtos/*`, `@services/*`, `@controllers/*`, `@middlewares/*`) y separación estricta entre la capa HTTP y la lógica de negocio.

## Estructura

```text
practica_4_1_soto_miguel/
├── src/
│   ├── controllers/       # HealthController, ProjectController (traductores HTTP)
│   ├── services/          # HealthService, ProjectService, errors.ts (agnósticos de Express)
│   ├── routes/            # health.routes.ts, project.routes.ts, index.ts
│   ├── dtos/              # health.dto.ts, project.dto.ts (contratos readonly)
│   ├── middlewares/       # request-logger.middleware.ts, error-handler.middleware.ts
│   ├── app.ts             # Instancia Express y pipeline de middlewares
│   └── server.ts          # Carga de .env y escucha en puerto TCP
├── .env.example
├── package.json
└── tsconfig.json
```

## Instalación, desarrollo y compilación

```bash
npm install

# Desarrollo con recarga en vivo (tsx)
npm run dev

# Verificación estricta de tipos
npm run typecheck

# Compilación a dist/ resolviendo path aliases (tsc + tsc-alias)
npm run build
npm start
```

## Ejemplos de prueba (`curl`)

```bash
# 1. Health check
curl http://127.0.0.1:3000/health

# 2. Listar proyectos
curl http://127.0.0.1:3000/api/v1/projects

# 3. Crear proyecto
curl -X POST http://127.0.0.1:3000/api/v1/projects \
  -H "Content-Type: application/json" \
  -d '{"title":"API Modular UAS","description":"Capas desacopladas","budget":12000}'

# 4. Actualizar estado de un proyecto
curl -X PATCH http://127.0.0.1:3000/api/v1/projects/1/status \
  -H "Content-Type: application/json" \
  -d '{"status":"completed"}'

# 5. Probar manejo de errores (404 / 422)
curl http://127.0.0.1:3000/api/v1/projects/999
```
