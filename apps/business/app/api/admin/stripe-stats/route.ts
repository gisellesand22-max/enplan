import { NextResponse } from 'next/server'
import Stripe from 'stripe'
import { createClient } from '@supabase/supabase-js'
import { isAdminEmail } from '../../../../lib/admin-auth'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
)

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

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

  const [invoices, subsActive, subsTrialing] = await Promise.all([
    stripe.invoices.list({ status: 'paid', limit: 100 }),
    stripe.subscriptions.list({ status: 'active', limit: 100 }),
    stripe.subscriptions.list({ status: 'trialing', limit: 100 }),
  ])

  const totalPaidCents = invoices.data.reduce((sum, inv) => sum + inv.amount_paid, 0)

  return NextResponse.json({
    totalPaidCents,
    paidInvoicesCount: invoices.data.length,
    realActiveSubscriptions: subsActive.data.length,
    realTrialingSubscriptions: subsTrialing.data.length,
  })
}
