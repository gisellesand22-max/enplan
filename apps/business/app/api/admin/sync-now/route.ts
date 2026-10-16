import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { isAdminEmail } from '../../../../lib/admin-auth'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
)

async function verifyAdmin(request: Request) {
  const authHeader = request.headers.get('Authorization')
  if (!authHeader?.startsWith('Bearer ')) return null
  const { data: { user } } = await supabase.auth.getUser(authHeader.slice(7))
  if (!isAdminEmail(user?.email)) return null
  return user
}

// Manual, on-demand export: pushes the CURRENT full dataset (not just new
// signups) to the configured CRM webhook URL, for building automations on
// businesses/users that already exist today.
export async function POST(request: Request) {
  const admin = await verifyAdmin(request)
  if (!admin) {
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
