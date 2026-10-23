'use client'

import { Suspense, useCallback, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { loadStripe } from '@stripe/stripe-js'
import { EmbeddedCheckoutProvider, EmbeddedCheckout } from '@stripe/react-stripe-js'
import { IconArrowLeft } from '@tabler/icons-react'
import { Logo } from '../../../components/Logo'
import { AuthProvider, useAuth } from '../../../lib/auth'
import { PLANS } from '../plans'

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!)

function PagarContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { session, subscription, loading } = useAuth()

  const planKey = searchParams.get('plan')
  const plan = PLANS.find((p) => p.key === planKey)
  // Set once at account creation (see /api/auth/register) and read from the
  // session, not a URL param, so it survives back navigation and reloads.
  const amigo = session?.user.user_metadata?.amigo === '1'

  useEffect(() => {
    if (!loading && !session) router.replace('/login')
  }, [loading, session, router])

  useEffect(() => {
    if (!loading && subscription) router.replace('/dashboard')
  }, [loading, subscription, router])

  useEffect(() => {
    if (!loading && !plan) router.replace('/elegir-plan')
  }, [loading, plan, router])

  const fetchClientSecret = useCallback(() => {
    if (!plan || !session?.access_token) return Promise.resolve('')
    return fetch('/api/stripe/embedded-checkout', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session.access_token}`,
      },
      body: JSON.stringify({ plan: plan.key }),
    })
      .then((r) => r.json())
      .then((data) => data.clientSecret)
  }, [plan, session?.access_token])

  if (loading || !session || !plan) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-carbon border-t-transparent" />
      </div>
    )
  }

  return (
    <main className="flex min-h-screen flex-col overflow-y-auto px-6 py-6">
      <div className="mx-auto flex w-full max-w-lg flex-1 flex-col">
        <button
          onClick={() => router.push('/elegir-plan')}
          className="inline-flex w-fit items-center gap-1 text-sm text-carbon/50 hover:text-carbon"
        >
          <IconArrowLeft size={16} />
          Elegir otro plan
        </button>

        <div className="mt-4 flex flex-col items-center text-center">
          <Logo size="md" />
          <h1 className="mt-3 font-montserrat text-xl font-extrabold">
            Plan {plan.name} · {plan.price}{plan.period}
          </h1>
          <p className="mt-1 text-sm text-carbon/60">
            {amigo ? (
              <>Cuenta de cortesía — <span className="font-semibold text-carbon">gratis</span>, no se te pedirá tarjeta.</>
            ) : (
              <>Primer mes <span className="font-semibold text-carbon">gratis</span>. Completa tu pago para activarlo.</>
            )}
          </p>
        </div>

        <div className="mt-6 flex-1 overflow-hidden rounded-2xl border border-arena-dark bg-white shadow-card">
          <EmbeddedCheckoutProvider
            key={plan.key}
            stripe={stripePromise}
            options={{ fetchClientSecret }}
          >
            <EmbeddedCheckout />
          </EmbeddedCheckoutProvider>
        </div>
      </div>
    </main>
  )
}

export default function PagarPage() {
  return (
    <AuthProvider>
      <Suspense fallback={null}>
        <PagarContent />
      </Suspense>
    </AuthProvider>
  )
}
