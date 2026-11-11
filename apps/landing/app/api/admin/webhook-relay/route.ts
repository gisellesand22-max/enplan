import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
)

// Called by Supabase's native Database Webhook on public.users INSERT.
// Not session-protected (Supabase isn't a logged-in user) — guarded by a
// shared secret instead. Forwards the payload as-is to whatever CRM URL
// is configured in app/admin/integraciones.
export async function POST(request: Request) {
  const { searchParams } = new URL(request.url)
  const secret = searchParams.get('secret')

  if (!process.env.WEBHOOK_RELAY_SECRET || secret !== process.env.WEBHOOK_RELAY_SECRET) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  }

  const payload = await request.json()

  const { data } = await supabase
    .from('admin_settings')
    .select('value')
    .eq('key', 'crm_webhook_url')
    .maybeSingle()

  const destination = data?.value
  if (!destination) {
    return NextResponse.json({ relayed: false, reason: 'No hay URL de CRM configurada' })
  }

  try {
    await fetch(destination, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    return NextResponse.json({ relayed: true })
  } catch (err) {
    console.error('webhook-relay forward error:', err)
    return NextResponse.json({ relayed: false, error: 'Error reenviando' }, { status: 502 })
  }
}
