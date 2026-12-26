import { z } from 'zod';

/**
 * Esquema Zod estricto para la creación de reservaciones en el Sistema PMS.
 * Combina validación de formato (UUID, ISO 8601), límites numéricos, defensa
 * contra Mass Assignment (`.strict()`) y validación semántica cruzada de fechas.
 */
export const CreateReservationSchema = z
  .object({
    roomId: z
      .string({ required_error: 'El roomId es obligatorio' })
      .uuid('El roomId debe ser un identificador UUID válido'),
    guestId: z
      .string({ required_error: 'El guestId es obligatorio' })
      .uuid('El guestId debe ser un identificador UUID válido'),
    checkInDate: z
      .string({ required_error: 'La fecha de entrada es obligatoria' })
      .datetime({ message: 'checkInDate debe ser una fecha ISO 8601 válida' }),
    checkOutDate: z
      .string({ required_error: 'La fecha de salida es obligatoria' })
      .datetime({ message: 'checkOutDate debe ser una fecha ISO 8601 válida' }),
    guestsCount: z
      .number({ invalid_type_error: 'guestsCount debe ser un número entero' })
      .int('El número de huéspedes debe ser entero')
      .min(1, 'Debe haber al menos 1 huésped')
      .max(10, 'El máximo permitido es 10 huéspedes por reserva'),
    specialRequests: z
      .string()
      .max(500, 'Las solicitudes especiales no pueden exceder 500 caracteres')
      .optional(),
  })
  .strict() // Impide inyección de campos sensibles: status, totalPrice, discount, isPaid
  .refine(
    (data) => new Date(data.checkOutDate).getTime() > new Date(data.checkInDate).getTime(),
    {
      message: 'La fecha de salida (checkOutDate) debe ser posterior a la fecha de entrada (checkInDate)',
      path: ['checkOutDate'],
    },
  );

/** Tipo estático inferido automáticamente del esquema de reservación */
export type CreateReservationDTO = z.infer<typeof CreateReservationSchema>;
