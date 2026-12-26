import swaggerJSDoc from 'swagger-jsdoc';

/**
 * Definición base OpenAPI 3.0.3 (OAS) para la API REST del Sistema PMS (UAS FIM).
 * Incluye servidores de entorno, etiquetas semánticas, esquema global BearerAuth (JWT)
 * y contratos reutilizables en `components/schemas` (incluyendo IETF RFC 7807).
 */
const swaggerOptions: swaggerJSDoc.Options = {
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'API de Gestión Hotelera (PMS) - UAS FIM',
      version: '1.0.0',
      description:
        'Especificación formal y documentación interactiva de la API REST del Sistema PMS. ' +
        'Incluye autenticación JWT (BearerAuth), autorización granular RBAC, validación estricta con Zod (.strict()) ' +
        'y estandarización de errores bajo IETF RFC 7807.',
      contact: {
        name: 'Dr. Herman Geovany Ayala Zúñiga',
        email: 'hayala@uas.edu.mx',
      },
    },
    servers: [
      {
        url: 'http://localhost:3000/api/v1',
        description: 'Servidor Local de Desarrollo',
      },
    ],
    tags: [
      { name: 'Health', description: 'Monitoreo y estado de salud del servidor backend.' },
      { name: 'Auth', description: 'Autenticación de usuarios y emisión de tokens JWT.' },
      { name: 'Rooms', description: 'Gestión del inventario de habitaciones protegida por RBAC y Zod.' },
      { name: 'Reservations', description: 'Gestión de reservaciones con validación estricta de fechas.' },
    ],
    components: {
      securitySchemes: {
        BearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Ingrese el token JWT obtenido en /auth/login para acceder a rutas protegidas.',
        },
      },
      schemas: {
        LoginRequest: {
          type: 'object',
          required: ['email', 'password'],
          additionalProperties: false,
          properties: {
            email: {
              type: 'string',
              format: 'email',
              example: 'admin@uas.edu.mx',
            },
            password: {
              type: 'string',
              format: 'password',
              minLength: 6,
              example: 'Admin1234!',
            },
          },
        },
        LoginResponse: {
          type: 'object',
          properties: {
            accessToken: {
              type: 'string',
              description: 'Token JWT firmado con HS256.',
              example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
            },
            tokenType: { type: 'string', example: 'Bearer' },
            expiresIn: { type: 'string', example: '2h' },
            user: {
              type: 'object',
              properties: {
                id: { type: 'string', format: 'uuid', example: 'e64df269-1be1-4284-ac70-e1428c4cfdfe' },
                email: { type: 'string', format: 'email', example: 'admin@uas.edu.mx' },
                role: { type: 'string', example: 'SUPER_ADMIN' },
                rights: {
                  type: 'array',
                  items: { type: 'string' },
                  example: ['rooms:*', 'reservations:*', 'hotels:*', 'users:*'],
                },
              },
            },
          },
        },
        CreateRoomRequest: {
          type: 'object',
          required: ['number', 'type', 'pricePerNight', 'capacity', 'hotelId'],
          additionalProperties: false,
          properties: {
            number: {
              type: 'string',
              minLength: 1,
              maxLength: 10,
              example: '305A',
            },
            type: {
              type: 'string',
              enum: ['STANDARD', 'DELUXE', 'SUITE', 'PRESIDENTIAL'],
              example: 'SUITE',
            },
            pricePerNight: {
              type: 'number',
              exclusiveMinimum: 0,
              example: 2450.5,
            },
            capacity: {
              type: 'integer',
              minimum: 1,
              maximum: 10,
              example: 4,
            },
            hotelId: {
              type: 'string',
              format: 'uuid',
              example: '550e8400-e29b-41d4-a716-446655440000',
            },
          },
        },
        Room: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid', example: '73e64faa-94f8-4d49-bea8-ec7faa0569ce' },
            number: { type: 'string', example: '305A' },
            type: { type: 'string', enum: ['STANDARD', 'DELUXE', 'SUITE', 'PRESIDENTIAL'], example: 'SUITE' },
            pricePerNight: { type: 'number', example: 2450.5 },
            capacity: { type: 'integer', example: 4 },
            hotelId: { type: 'string', format: 'uuid', example: '550e8400-e29b-41d4-a716-446655440000' },
            status: { type: 'string', enum: ['AVAILABLE', 'OCCUPIED', 'CLEANING', 'MAINTENANCE'], example: 'AVAILABLE' },
            createdAt: { type: 'string', format: 'date-time', example: '2026-12-26T06:43:00.467Z' },
            createdBy: { type: 'string', format: 'email', example: 'admin@uas.edu.mx' },
          },
        },
        RoomCreatedResponse: {
          type: 'object',
          properties: {
            message: { type: 'string', example: 'Habitación registrada exitosamente.' },
            data: { $ref: '#/components/schemas/Room' },
            validatedKeys: {
              type: 'array',
              items: { type: 'string' },
              example: ['number', 'type', 'pricePerNight', 'capacity', 'hotelId'],
            },
          },
        },
        RoomsListResponse: {
          type: 'object',
          properties: {
            count: { type: 'integer', example: 1 },
            data: {
              type: 'array',
              items: { $ref: '#/components/schemas/Room' },
            },
          },
        },
        CreateReservationRequest: {
          type: 'object',
          required: ['roomId', 'guestId', 'checkInDate', 'checkOutDate', 'guestsCount'],
          additionalProperties: false,
          properties: {
            roomId: { type: 'string', format: 'uuid', example: '73e64faa-94f8-4d49-bea8-ec7faa0569ce' },
            guestId: { type: 'string', format: 'uuid', example: '2a1b3c4d-5e6f-4789-8abc-def012345678' },
            checkInDate: { type: 'string', format: 'date-time', example: '2026-12-27T15:00:00.000Z' },
            checkOutDate: { type: 'string', format: 'date-time', example: '2026-12-30T12:00:00.000Z' },
            guestsCount: { type: 'integer', minimum: 1, maximum: 10, example: 2 },
            specialRequests: { type: 'string', maxLength: 500, example: 'Cuna para bebé y vista al mar.' },
          },
        },
        ValidationFieldError: {
          type: 'object',
          required: ['field', 'rule', 'message'],
          properties: {
            field: { type: 'string', example: 'pricePerNight' },
            rule: { type: 'string', example: 'too_small' },
            message: { type: 'string', example: 'El precio debe ser un número positivo mayor a 0' },
          },
        },
        ErrorRFC7807: {
          type: 'object',
          required: ['type', 'title', 'status', 'detail', 'instance', 'timestamp'],
          description: 'Contrato estándar de error HTTP conforme a IETF RFC 7807 (Problem Details for HTTP APIs).',
          properties: {
            type: {
              type: 'string',
              format: 'uri',
              example: 'https://api.pms.uas.edu.mx/errors/validation-failed',
            },
            title: { type: 'string', example: 'Unprocessable Content' },
            status: { type: 'integer', example: 422 },
            detail: { type: 'string', example: "La validación de 'body' falló con 1 error(es) de esquema." },
            instance: { type: 'string', example: '/api/v1/rooms' },
            timestamp: { type: 'string', format: 'date-time', example: '2026-12-26T06:45:37.249Z' },
            errors: {
              type: 'array',
              description: 'Detalle campo por campo presente en errores HTTP 422 de validación Zod.',
              items: { $ref: '#/components/schemas/ValidationFieldError' },
            },
          },
        },
      },
    },
  },
  apis: ['./src/routes/*.ts', './src/components/**/*.ts'],
};

export const swaggerSpec = swaggerJSDoc(swaggerOptions);
