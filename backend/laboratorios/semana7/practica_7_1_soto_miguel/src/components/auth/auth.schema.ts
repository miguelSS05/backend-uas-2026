import { z } from 'zod';

export const loginSchema = z
  .object({
    email: z
      .string({ required_error: 'El correo electrónico es obligatorio' })
      .trim()
      .email('El correo electrónico no tiene un formato válido'),
    password: z
      .string({ required_error: 'La contraseña es obligatoria' })
      .min(1, 'La contraseña no puede estar vacía'),
  })
  .strict();

export type LoginInput = z.infer<typeof loginSchema>;
