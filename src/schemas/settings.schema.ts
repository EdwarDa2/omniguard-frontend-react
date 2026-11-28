import { z } from 'zod'

/**
 * URL de webhook: solo HTTPS (o http://localhost para desarrollo),
 * sin credenciales incrustadas y sin direcciones privadas (protección SSRF).
 * Control 1 — Validación de entradas (cliente).
 */
const isPrivateHost = (hostname: string): boolean => {
  const h = hostname.toLowerCase()
  if (h === 'localhost' || h.endsWith('.localhost')) return false // permitido en dev
  if (h === '0.0.0.0' || h === '::' || h === '[::]') return true
  if (/^127\./.test(h) || /^10\./.test(h)) return true
  if (/^192\.168\./.test(h)) return true
  if (/^172\.(1[6-9]|2\d|3[01])\./.test(h)) return true
  if (/^169\.254\./.test(h)) return true
  return false
}

export const webhookUrlSchema = z
  .string()
  .trim()
  .min(1, 'La URL del webhook es obligatoria')
  .max(500, 'La URL del webhook es demasiado larga')
  .url('Debe ser una URL válida')
  .refine(
    (value) => {
      const url = new URL(value)
      return url.protocol === 'https:' || url.hostname === 'localhost'
    },
    { message: 'Solo se permiten URL HTTPS (o localhost en desarrollo)' },
  )
  .refine(
    (value) => {
      const url = new URL(value)
      return !url.username && !url.password
    },
    { message: 'La URL no debe contener credenciales incrustadas' },
  )
  .refine(
    (value) => !isPrivateHost(new URL(value).hostname),
    { message: 'No se permiten direcciones privadas en el webhook' },
  )

export const telegramChatIdsSchema = z
  .string()
  .trim()
  .max(500, 'Lista de chat IDs demasiado larga')
  .refine(
    (value) => value === '' || /^[0-9,\s-]+$/.test(value),
    { message: 'Solo se permiten números, comas y guiones' },
  )

export const severityRulesSchema = z.object({
  notifyCritical: z.boolean(),
  notifyHigh: z.boolean(),
  notifyMedium: z.boolean(),
  notifyLow: z.boolean(),
})

export const createUserSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, 'El usuario debe tener al menos 3 caracteres')
    .max(50)
    .regex(/^[A-Za-z0-9._@-]+$/, 'Caracteres no permitidos en el usuario'),
  email: z.string().trim().email('Correo electrónico inválido').max(120),
  password: z
    .string()
    .min(12, 'La contraseña debe tener al menos 12 caracteres')
    .max(128),
})

export type WebhookUrl = z.infer<typeof webhookUrlSchema>
export type CreateUserInput = z.infer<typeof createUserSchema>
