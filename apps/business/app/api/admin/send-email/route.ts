import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { Resend } from 'resend'
import { isAdminEmail } from '../../../../lib/admin-auth'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
)

const resend = new Resend(process.env.RESEND_API_KEY)

async function verifyAdmin(request: Request) {
  const authHeader = request.headers.get('Authorization')
  if (!authHeader?.startsWith('Bearer ')) return null
  const { data: { user } } = await supabase.auth.getUser(authHeader.slice(7))
  if (!isAdminEmail(user?.email)) return null
  return user
}

export async function POST(request: Request) {
  const admin = await verifyAdmin(request)
  if (!admin) {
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
