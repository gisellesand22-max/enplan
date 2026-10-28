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

export async function GET(request: Request) {
  const admin = await verifyAdmin(request)
  if (!admin) {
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
