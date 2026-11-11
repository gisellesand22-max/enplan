import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { Resend } from 'resend'
import { ADMIN_COOKIE_NAME, isValidAdminSessionToken } from '../../../../lib/admin-session'

const resend = new Resend(process.env.RESEND_API_KEY)

async function isAdmin() {
  const cookieStore = await cookies()
  return isValidAdminSessionToken(cookieStore.get(ADMIN_COOKIE_NAME)?.value)
}

export async function POST(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
  }

  const { to, subject, html } = await request.json()

  if (!Array.isArray(to) || to.length === 0 || !subject || !html) {
    return NextResponse.json({ error: 'Faltan to, subject o html' }, { status: 400 })
  }

  const results = await Promise.all(
    to.map(async (email: string) => {
      try {
        const { error } = await resend.emails.send({
          from: 'enplan. <no-reply@enplan.app>',
          to: email,
          subject,
          html,
        })
        return { email, ok: !error, error: error?.message }
      } catch (err) {
        return { email, ok: false, error: err instanceof Error ? err.message : 'Error desconocido' }
      }
    }),
  )

  return NextResponse.json({ results })
}
