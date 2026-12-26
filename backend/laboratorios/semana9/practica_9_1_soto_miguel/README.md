# Práctica 9.1 — Documentación OpenAPI 3.0.3 con Swagger UI (Sistema PMS)

**Estudiante:** Miguel Soto  
**Semana:** 9 · Actividad 9.1  
**Stack:** Node.js (ESM), Express 4, TypeScript estricto, `swagger-ui-express`, `swagger-jsdoc`, OpenAPI `3.0.3`, JWT (`BearerAuth`), RBAC, Zod (`.strict()`) y errores `IETF RFC 7807`.

## Instalación y ejecución

```bash
cd semana9/practica_9_1_soto_miguel
npm install
npm run dev
```

Ejecutar la verificación automatizada (especificación `/api/docs.json`, interfaz `/api/docs` y flujo autenticado):

```bash
npm test
```

## Prueba interactiva en vivo en Swagger UI

1. Abrir **http://localhost:3000/api/docs** en el navegador (y revisar el esquema crudo en **http://localhost:3000/api/docs.json**).
2. Desplegar **`POST /auth/login`** (sección **Auth**), pulsar **Try it out → Execute** con el ejemplo precargado (`admin@uas.edu.mx` / `Admin1234!`) y copiar el valor de `accessToken`.
3. Pulsar el botón **Authorize 🔓** en la parte superior derecha, pegar el token JWT en `BearerAuth` y confirmar con **Authorize → Close**.
4. Desplegar **`POST /rooms`** (sección **Rooms**), seleccionar el ejemplo **`CasoValido`** y pulsar **Execute**: Swagger UI enviará automáticamente `Authorization: Bearer <token>` y responderá **`201 Created`**.
5. Opcionalmente, seleccionar **`AtaqueMassAssignment`** en `POST /rooms` para verificar el rechazo **`422 Unprocessable Content`** en formato `ErrorRFC7807`.
