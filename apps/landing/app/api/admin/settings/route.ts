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
  if (!(await isAdmin())) {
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
