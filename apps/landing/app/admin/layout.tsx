import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import {
  ADMIN_COOKIE_NAME,
  ADMIN_SESSION_MAX_AGE,
  createAdminSessionToken,
  isCorrectAdminPassword,
  isValidAdminSessionToken,
} from '../../lib/admin-session'
import { AdminNav } from './AdminNav'

export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

async function loginAction(formData: FormData) {
  'use server'
  const password = String(formData.get('password') ?? '')
  const cookieStore = await cookies()
  if (!isCorrectAdminPassword(password)) {
    cookieStore.set('admin_login_error', '1', { maxAge: 10, path: '/admin' })
    redirect('/admin')
  }
  cookieStore.set(ADMIN_COOKIE_NAME, createAdminSessionToken(), {
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    maxAge: ADMIN_SESSION_MAX_AGE,
    path: '/',
  })
  redirect('/admin')
}

async function logoutAction() {
  'use server'
  const cookieStore = await cookies()
  cookieStore.delete(ADMIN_COOKIE_NAME)
  redirect('/admin')
}

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies()
  const authed = isValidAdminSessionToken(cookieStore.get(ADMIN_COOKIE_NAME)?.value)
  const loginError = cookieStore.get('admin_login_error')?.value === '1'

  if (!authed) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-arena px-6">
        <form action={loginAction} className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-lg">
          <h1 className="font-montserrat text-xl font-bold text-carbon">Panel de administrador</h1>
          <p className="mt-1 text-sm text-carbon/50">Acceso restringido.</p>
          <input
            type="password"
            name="password"
            placeholder="Contraseña"
            required
            autoFocus
            className="mt-5 w-full rounded-xl border border-arena-dark bg-arena px-4 py-2.5 text-sm outline-none focus:border-carbon/40"
          />
          {loginError && (
            <p className="mt-2 text-sm text-red-600">Contraseña incorrecta.</p>
          )}
          <button
            type="submit"
            className="mt-4 w-full rounded-full bg-lima px-4 py-2.5 text-sm font-semibold text-carbon"
          >
            Entrar
          </button>
        </form>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-arena">
      <div className="flex items-center justify-between gap-3 border-b border-arena-dark px-5 pt-5">
        <AdminNav />
        <form action={logoutAction}>
          <button type="submit" className="pb-2.5 text-sm text-carbon/50 hover:text-carbon">
            Salir
          </button>
        </form>
      </div>
      <main className="mx-auto max-w-5xl px-5 py-6">{children}</main>
    </div>
  )
}
