import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { createClient } from '@supabase/supabase-js'
import { ADMIN_COOKIE_NAME, isValidAdminSessionToken } from '../../../../lib/admin-session'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
)

async function isAdmin() {
  const cookieStore = await cookies()
  return isValidAdminSessionToken(cookieStore.get(ADMIN_COOKIE_NAME)?.value)
}

// Manual, on-demand export: pushes the CURRENT full dataset (not just new
// signups) to the configured CRM webhook URL, for building automations on
// businesses/users that already exist today.
export async function POST() {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
  }

  const { data: setting } = await supabase
    .from('admin_settings')
    .select('value')
    .eq('key', 'crm_webhook_url')
    .maybeSingle()

  const destination = setting?.value
  if (!destination) {
    return NextResponse.json({ error: 'No hay URL de CRM configurada' }, { status: 400 })
  }

  const [{ data: users }, { data: negocios }, { data: suscripciones }] = await Promise.all([
    supabase.from('users').select('id, email, nombre, role, plan_consumidor, created_at'),
    supabase.from('negocios').select('id, user_id, nombre, categoria, plan, activo, telefono, whatsapp, created_at'),
    supabase.from('suscripciones').select('email, plan, estado, precio_mensual, periodo_fin'),
  ])

  try {
    const res = await fetch(destination, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        event: 'sync_manual',
        synced_at: new Date().toISOString(),
        users: users ?? [],
        negocios: negocios ?? [],
        suscripciones: suscripciones ?? [],
      }),
    })
    return NextResponse.json({
      synced: true,
      destinationStatus: res.status,
      counts: { users: users?.length ?? 0, negocios: negocios?.length ?? 0 },
    })
  } catch (err) {
    console.error('sync-now error:', err)
    return NextResponse.json({ error: 'Error enviando a la URL configurada' }, { status: 502 })
  }
}
