'use client'

import { Suspense, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { IconCheck } from '@tabler/icons-react'
import { Logo } from '../../components/Logo'
import { AuthProvider, useAuth } from '../../lib/auth'
import { PLANS, type Plan } from './plans'

function PlanCard({ plan, onSelect }: { plan: Plan; onSelect: () => void }) {
  return (
    <button
      onClick={onSelect}
      className="relative flex flex-col rounded-2xl border-2 border-arena-dark bg-white p-6 text-left transition-all hover:border-carbon/30 hover:shadow-md"
    >
      {plan.popular && (
        <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-lima px-4 py-1 text-xs font-bold text-carbon">
          Más popular
        </span>
      )}
      <h3 className="font-montserrat text-lg font-bold">{plan.name}</h3>
      <div className="mt-2 flex items-baseline gap-1">
        <span className="font-montserrat text-3xl font-extrabold">{plan.price}</span>
        <span className="text-sm text-carbon/50">{plan.period}</span>
      </div>
      <ul className="mt-4 flex flex-col gap-2">
        {plan.features.map((f) => (
          <li key={f} className="flex items-start gap-2 text-sm text-carbon/70">
            <IconCheck size={16} className="mt-0.5 shrink-0 text-lima" />
            {f}
          </li>
        ))}
      </ul>
      <div className="mt-6 rounded-xl bg-arena py-2.5 text-center text-sm font-semibold text-carbon/60">
        Elegir plan
      </div>
    </button>
  )
}

function ElegirPlanContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const amigo = searchParams.get('amigo')
  const { session, subscription, loading, signOut } = useAuth()

  useEffect(() => {
    if (!loading && !session) router.replace('/login')
  }, [loading, session, router])

  useEffect(() => {
    if (!loading && subscription) router.replace('/dashboard')
  }, [loading, subscription, router])

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-carbon border-t-transparent" />
      </div>
    )
  }

  if (!session) return null

  return (
    <main className="min-h-screen px-6 py-10">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8 flex flex-col items-center text-center">
          <Logo size="lg" />
          <h1 className="mt-4 font-montserrat text-2xl font-extrabold">
            Elige tu plan
          </h1>
          <p className="mt-2 text-sm text-carbon/60">
            {amigo ? (
              <>Cuenta de cortesía — <span className="font-semibold text-carbon">gratis</span>, sin tarjeta.</>
            ) : (
              <>Primer mes <span className="font-semibold text-carbon">gratis</span>. Sin compromiso, cancela cuando quieras.</>
            )}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {PLANS.map((plan) => (
            <PlanCard
              key={plan.key}
              plan={plan}
              onSelect={() =>
                router.push(
                  amigo
                    ? `/elegir-plan/pagar?plan=${plan.key}&amigo=${encodeURIComponent(amigo)}`
                    : `/elegir-plan/pagar?plan=${plan.key}`,
                )
              }
            />
          ))}
        </div>

        <div className="mt-10 flex flex-col items-center gap-1 text-center">
          <p className="text-xs text-carbon/40">
            Conectada como <span className="font-medium text-carbon/60">{session.user.email}</span>
          </p>
          <button
            type="button"
            onClick={async () => {
              await signOut()
              router.replace('/login')
            }}
            className="text-xs font-semibold text-carbon/50 underline-offset-2 hover:underline"
          >
            ¿No es tu cuenta? Cerrar sesión e iniciar con otra
          </button>
        </div>
      </div>
    </main>
  )
}

export default function ElegirPlanPage() {
  return (
    <AuthProvider>
      <Suspense fallback={null}>
        <ElegirPlanContent />
      </Suspense>
    </AuthProvider>
  )
}
