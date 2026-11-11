import crypto from 'crypto'

export const ADMIN_COOKIE_NAME = 'enplan_admin_session'
export const ADMIN_SESSION_MAX_AGE = 60 * 60 * 24 * 30 // 30 días

function sign(value: string): string {
  const secret = process.env.ADMIN_SESSION_SECRET
  if (!secret) throw new Error('ADMIN_SESSION_SECRET no configurado')
  return crypto.createHmac('sha256', secret).update(value).digest('hex')
}

function timingSafeEqualStrings(a: string, b: string): boolean {
  const bufA = Buffer.from(a)
  const bufB = Buffer.from(b)
  if (bufA.length !== bufB.length) return false
  return crypto.timingSafeEqual(bufA, bufB)
}

export function createAdminSessionToken(): string {
  const expiresAt = Date.now() + ADMIN_SESSION_MAX_AGE * 1000
  const payload = String(expiresAt)
  return `${payload}.${sign(payload)}`
}

export function isValidAdminSessionToken(token: string | undefined | null): boolean {
  if (!token) return false
  const [payload, signature] = token.split('.')
  if (!payload || !signature) return false
  if (!timingSafeEqualStrings(signature, sign(payload))) return false
  const expiresAt = Number(payload)
  return Number.isFinite(expiresAt) && Date.now() < expiresAt
}

export function isCorrectAdminPassword(candidate: string): boolean {
  const real = process.env.ADMIN_PASSWORD
  if (!real) return false
  return timingSafeEqualStrings(candidate, real)
}
