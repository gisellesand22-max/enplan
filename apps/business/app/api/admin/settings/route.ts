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

  const { data } = await supabase
    .from('admin_settings')
    .select('value, updated_at')
    .eq('key', 'crm_webhook_url')
    .maybeSingle()

  return NextResponse.json({
    crmWebhookUrl: data?.value ?? '',
    updatedAt: data?.updated_at ?? null,
  })
}

export async function POST(request: Request) {
  const admin = await verifyAdmin(request)
  if (!admin) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
  }

  const { crmWebhookUrl } = await request.json()

  if (typeof crmWebhookUrl !== 'string') {
    return NextResponse.json({ error: 'crmWebhookUrl inválido' }, { status: 400 })
  }

  const { error } = await supabase
    .from('admin_settings')
    .upsert({ key: 'crm_webhook_url', value: crmWebhookUrl, updated_at: new Date().toISOString() })

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ success: true })
}
