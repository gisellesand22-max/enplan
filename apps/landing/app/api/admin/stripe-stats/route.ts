import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import Stripe from 'stripe'
import { ADMIN_COOKIE_NAME, isValidAdminSessionToken } from '../../../../lib/admin-session'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

async function isAdmin() {
  const cookieStore = await cookies()
  return isValidAdminSessionToken(cookieStore.get(ADMIN_COOKIE_NAME)?.value)
}

export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
  }

  const [invoices, subsActive, subsTrialing] = await Promise.all([
    stripe.invoices.list({ status: 'paid', limit: 100 }),
    stripe.subscriptions.list({ status: 'active', limit: 100 }),
    stripe.subscriptions.list({ status: 'trialing', limit: 100 }),
  ])

  // Stripe marca como "paid" incluso la factura de $0 que arranca el mes de
  // prueba gratis — eso no es dinero cobrado. Solo cuenta facturas con monto
  // real para que "Pagos recibidos" no mienta sobre ingresos reales.
  const realPayments = invoices.data.filter((inv) => inv.amount_paid > 0)
  const totalPaidCents = realPayments.reduce((sum, inv) => sum + inv.amount_paid, 0)

  return NextResponse.json({
    totalPaidCents,
    paidInvoicesCount: realPayments.length,
    realActiveSubscriptions: subsActive.data.length,
    realTrialingSubscriptions: subsTrialing.data.length,
  })
}
