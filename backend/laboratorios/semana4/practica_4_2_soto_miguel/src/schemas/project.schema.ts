import { z } from 'zod';

/**
 * Esquema estricto para la creación de proyectos.
 * El modificador .strict() rechaza cualquier propiedad no declarada,
 * mitigando ataques de Mass Assignment (OWASP API3:2023).
 */
export const createProjectSchema = z
  .object({
    title: z
      .string({
        required_error: 'El título es obligatorio',
        invalid_type_error: 'El título debe ser una cadena de texto',
      })
      .trim()
      .min(5, 'El título debe contener al menos 5 caracteres')
      .max(120, 'El título no debe exceder los 120 caracteres'),
    description: z
      .string({
        invalid_type_error: 'La descripción debe ser una cadena de texto',
      })
      .trim()
      .max(500, 'La descripción no debe exceder los 500 caracteres')
      .optional(),
    budget: z
      .number({
        required_error: 'El presupuesto es obligatorio',
        invalid_type_error: 'El presupuesto debe ser un número positivo mayor a 0',
      })
      .positive('El presupuesto debe ser un número positivo mayor a 0'),
  })
  .strict();

/** Esquema para validar parámetros de ruta (req.params) */
export const projectParamsSchema = z.object({
  id: z
    .string()
    .regex(/^\d+$/, 'El identificador del proyecto debe ser numérico positivo')
    .transform((val) => Number(val)),
});

/** Esquema para validar parámetros de consulta (req.query) */
export const projectQuerySchema = z
  .object({
    minBudget: z.coerce
      .number({ invalid_type_error: 'minBudget debe ser numérico' })
      .nonnegative('minBudget no puede ser negativo')
      .optional(),
    limit: z.coerce
      .number({ invalid_type_error: 'limit debe ser un entero positivo' })
      .int('limit debe ser un número entero')
      .min(1, 'limit debe ser al menos 1')
      .max(100, 'limit no puede superar 100')
      .default(20),
  })
  .strict();

/** Inferencia estática DRY: única fuente de verdad entre validación y tipado */
export type CreateProjectDTO = z.infer<typeof createProjectSchema>;
export type ProjectParamsDTO = z.infer<typeof projectParamsSchema>;
export type ProjectQueryDTO = z.infer<typeof projectQuerySchema>;
