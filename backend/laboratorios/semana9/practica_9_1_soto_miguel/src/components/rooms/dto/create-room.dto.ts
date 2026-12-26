import { z } from 'zod';

/**
 * Esquema Zod estricto para la creación de habitaciones en el Sistema PMS.
 * Aplica `.strict()` para mitigar Mass Assignment (OWASP API3:2023), bloqueando
 * cualquier propiedad espuria como `id`, `createdAt`, `isDeleted` o `isAdmin`.
 */
export const CreateRoomSchema = z
  .object({
    number: z
      .string({ required_error: 'El número de habitación es obligatorio' })
      .min(1, 'El número de habitación es obligatorio')
      .max(10, 'El número de habitación no puede superar 10 caracteres'),
    type: z.enum(['STANDARD', 'DELUXE', 'SUITE', 'PRESIDENTIAL'], {
      errorMap: () => ({
        message: 'El tipo debe ser STANDARD, DELUXE, SUITE o PRESIDENTIAL',
      }),
    }),
    pricePerNight: z
      .number({ invalid_type_error: 'pricePerNight debe ser un número' })
      .positive('El precio debe ser un número positivo mayor a 0'),
    capacity: z
      .number({ invalid_type_error: 'capacity debe ser un número entero' })
      .int('La capacidad debe ser un número entero')
      .min(1, 'La capacidad mínima es 1 huésped')
      .max(10, 'La capacidad máxima es 10 huéspedes'),
    hotelId: z
      .string({ required_error: 'El hotelId es obligatorio' })
      .uuid('El hotelId debe ser un identificador UUID válido'),
  })
  .strict(); // Bloquea tajantemente cualquier propiedad espuria (Mass Assignment)

/** Tipo estático inferido directamente del esquema (principio DRY: única fuente de verdad) */
export type CreateRoomDTO = z.infer<typeof CreateRoomSchema>;
