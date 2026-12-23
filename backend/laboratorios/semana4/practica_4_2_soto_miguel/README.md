# Práctica 4.2 — Validación en Tiempo de Ejecución con Zod, OWASP API3:2023 y RFC 7807

Proyecto de demostración en **Node.js v20 LTS + TypeScript (ESM) + Express + Zod** correspondiente a la Actividad 4.2 (Semana 4).

## Estructura

```text
practica_4_2_soto_miguel/
├── src/
│   ├── schemas/project.schema.ts              # Esquemas Zod (.strict()) + inferencia DRY (z.infer)
│   ├── middlewares/validate.middleware.ts     # Middleware Fábrica (body, query, params)
│   ├── middlewares/error-handler.middleware.ts # Manejador global IETF RFC 7807 (422)
│   ├── routes/projects.routes.ts              # Endpoint /unsafe (Type Erasure) y rutas protegidas
│   ├── app.ts                                 # Configuración de Express
│   ├── server.ts                              # Arranque del servidor HTTP
│   └── test-suite.ts                          # Suite automatizada de 6 escenarios
├── reporte_validacion_zod_soto_miguel.docx    # Informe técnico formal (Arial 11/12, interlineado 1.15)
├── package.json
└── tsconfig.json
```

## Instalación y pruebas

```bash
npm install
npm test
```

Para levantar el servidor HTTP manualmente:

```bash
npm run build
npm start
```
