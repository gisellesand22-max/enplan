import { NextResponse } from 'next/server'
import Stripe from 'stripe'
import { createClient } from '@supabase/supabase-js'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
)

const PLAN_PRICES: Record<string, string> = {
  basico: process.env.STRIPE_PRICE_BASICO!,
  pro: process.env.STRIPE_PRICE_PRO!,
  premium: process.env.STRIPE_PRICE_PREMIUM!,
}

async function verifyUser(request: Request) {
  const authHeader = request.headers.get('Authorization')
  if (!authHeader?.startsWith('Bearer ')) return null
  const { data: { user } } = await supabase.auth.getUser(authHeader.slice(7))
  return user
}

export async function POST(request: Request) {
  try {
    const user = await verifyUser(request)
    if (!user) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    const { subscriptionId, newPlan } = await request.json()

    if (!subscriptionId || !newPlan || !PLAN_PRICES[newPlan]) {
      return NextResponse.json(
        { error: 'Se requiere subscriptionId y un plan válido' },
        { status: 400 },
      )
    }

    const { data: sub } = await supabase
      .from('suscripciones')
      .select('email')
      .eq('stripe_subscription_id', subscriptionId)
      .single()

    if (!sub || sub.email !== user.email) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
    }

    // Cuentas de cortesía (negocios que diste de alta gratis) tienen un
    // stripe_subscription_id que no existe de verdad en Stripe. En vez de
    // fallar, para esos casos solo actualizamos el plan en nuestra base de
    // datos — no hay nada que prorratear porque no hay cobro real.
    let billedByStripe = true
    try {
      const subscription = await stripe.subscriptions.retrieve(subscriptionId)
      const itemId = subscription.items.data[0]?.id
      if (!itemId) {
        return NextResponse.json(
          { error: 'No se encontró el item de suscripción' },
          { status: 400 },
        )
      }
      await stripe.subscriptions.update(subscriptionId, {
        items: [{ id: itemId, price: PLAN_PRICES[newPlan] }],
        proration_behavior: 'create_prorations',
        metadata: { plan: newPlan },
      })
    } catch (stripeErr) {
      const isMissing =
        stripeErr instanceof Stripe.errors.StripeError && stripeErr.code === 'resource_missing'
      if (!isMissing) throw stripeErr
      billedByStripe = false
    }

    await supabase.from('suscripciones').update({ plan: newPlan }).eq('stripe_subscription_id', subscriptionId)
    const { data: negocioUser } = await supabase.from('users').select('id').eq('email', user.email).maybeSingle()
    if (negocioUser) {
      await supabase.from('negocios').update({ plan: newPlan }).eq('user_id', negocioUser.id)
    }

    return NextResponse.json({
      status: billedByStripe ? 'updated' : 'updated_local_only',
      plan: newPlan,
    })
  } catch (err) {
    console.error('Stripe change-plan error:', err)
    return NextResponse.json(
      { error: 'Error al cambiar de plan' },
      { status: 500 },
    )
  }
}
