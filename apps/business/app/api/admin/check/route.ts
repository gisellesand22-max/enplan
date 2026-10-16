import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { isAdminEmail } from '../../../../lib/admin-auth'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
)

export async function GET(request: Request) {
  const authHeader = request.headers.get('Authorization')
  if (!authHeader?.startsWith('Bearer ')) {
    return NextResponse.json({ isAdmin: false }, { status: 401 })
  }

  const { data: { user } } = await supabase.auth.getUser(authHeader.slice(7))
  return NextResponse.json({ isAdmin: isAdminEmail(user?.email) })
}
