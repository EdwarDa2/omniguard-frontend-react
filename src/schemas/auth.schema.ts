import { z } from 'zod'

/**
 * Esquema de validación de credenciales antes de enviarlas a la API.
 * Control 1 — Validación de entradas (cliente).
 */
export const loginSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, 'El usuario debe tener al menos 3 caracteres')
    .max(50, 'El usuario no puede exceder 50 caracteres')
    .regex(
      /^[A-Za-z0-9._@-]+$/,
      'El usuario solo admite letras, números, punto, guion, guion bajo y @',
    ),
  password: z
    .string()
    .min(8, 'La contraseña debe tener al menos 8 caracteres')
    .max(128, 'La contraseña no puede exceder 128 caracteres'),
})

export type LoginInput = z.infer<typeof loginSchema>
