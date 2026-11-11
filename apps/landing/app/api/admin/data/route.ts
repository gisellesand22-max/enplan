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

export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
  }

  const [{ data: users }, { data: negocios }, { data: suscripciones }, { data: promociones }, { data: activaciones }, { data: guardados }, { data: shareEvents }] = await Promise.all([
    supabase.from('users').select('id, email, nombre, role, plan_consumidor, created_at').order('created_at', { ascending: false }),
    supabase.from('negocios').select('id, user_id, nombre, categoria, plan, activo, created_at'),
    supabase.from('suscripciones').select('email, plan, estado, precio_mensual, periodo_fin, created_at'),
    supabase.from('promociones').select('id, negocio_id, tipo, titulo, valor, activa, fecha_inicio, fecha_fin, created_at').order('created_at', { ascending: false }),
    supabase.from('activaciones').select('id, user_id, negocio_id, promo_id, codigo_validacion, estado, ahorro_calculado, timestamp_activacion, timestamp_uso').order('timestamp_activacion', { ascending: false }),
    supabase.from('guardados').select('user_id, negocio_id, created_at'),
    supabase.from('share_events').select('id, user_id, negocio_id, tipo, created_at'),
  ])

  return NextResponse.json({
    users: users ?? [],
    negocios: negocios ?? [],
    suscripciones: suscripciones ?? [],
    promociones: promociones ?? [],
    activaciones: activaciones ?? [],
    guardados: guardados ?? [],
    shareEvents: shareEvents ?? [],
  })
}
