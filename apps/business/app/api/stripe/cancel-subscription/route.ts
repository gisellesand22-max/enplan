import { NextResponse } from 'next/server'
import Stripe from 'stripe'
import { createClient } from '@supabase/supabase-js'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
)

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

    const { subscriptionId, feedback, comment } = await request.json()

    if (!subscriptionId) {
      return NextResponse.json(
        { error: 'Se requiere subscriptionId' },
        { status: 400 },
      )
    }

    const FEEDBACK_OPTIONS = [
      'customer_service',
      'low_quality',
      'missing_features',
      'other',
      'switched_service',
      'too_complex',
      'too_expensive',
      'unused',
    ]
    if (!feedback || !FEEDBACK_OPTIONS.includes(feedback)) {
      return NextResponse.json(
        { error: 'Selecciona un motivo de cancelación' },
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

    let updated: Stripe.Subscription | null = null
    try {
      updated = await stripe.subscriptions.update(subscriptionId, {
        cancel_at_period_end: true,
        cancellation_details: {
          feedback,
          comment: comment || undefined,
        },
      })
    } catch (stripeErr) {
      // Suscripciones sembradas manualmente (pruebas/demo) no existen en Stripe.
      // No hay nada que cobrar ahí, así que cancelamos solo en nuestra base.
      const notFound =
        stripeErr instanceof Stripe.errors.StripeInvalidRequestError &&
        stripeErr.code === 'resource_missing'
      if (!notFound) throw stripeErr
    }

    const now = new Date().toISOString()
    await supabase
      .from('suscripciones')
      .update({
        ...(updated ? {} : { estado: 'cancelada', cancelada_en: now }),
        motivo_cancelacion: feedback,
        comentario_cancelacion: comment || null,
        updated_at: now,
      })
      .eq('stripe_subscription_id', subscriptionId)

    return NextResponse.json({
      status: updated?.status ?? 'canceled',
      cancel_at_period_end: updated?.cancel_at_period_end ?? false,
      current_period_end: updated?.current_period_end ?? null,
      local_only: !updated,
    })
  } catch (err) {
    console.error('Stripe cancel error:', err)
    return NextResponse.json(
      { error: 'Error al cancelar suscripción' },
      { status: 500 },
    )
  }
}
