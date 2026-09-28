'use client'

import { useCallback, useState } from 'react'
import { useRouter } from 'next/navigation'
import { IconArrowLeft, IconCircleCheck } from '@tabler/icons-react'
import { Button } from '@enplan/ui'
import { useAuth } from '../../../lib/auth'
import { PLANES } from '../../../lib/demo'

const MOTIVOS: { value: string; label: string }[] = [
  { value: 'too_expensive', label: 'Es muy caro' },
  { value: 'missing_features', label: 'Le faltan funciones que necesito' },
  { value: 'low_quality', label: 'No cumplió mis expectativas' },
  { value: 'too_complex', label: 'Es muy complicado de usar' },
  { value: 'switched_service', label: 'Estoy usando otra plataforma' },
  { value: 'unused', label: 'Ya no lo estoy usando' },
  { value: 'customer_service', label: 'El soporte no fue bueno' },
  { value: 'other', label: 'Otro motivo' },
]

function formatFecha(iso: string | null) {
  if (!iso) return null
  return new Date(iso).toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' })
}

export default function CancelarPlanPage() {
  const router = useRouter()
  const { session, subscription } = useAuth()
  const currentPlanData = PLANES.find((p) => p.id === subscription?.plan)

  const [motivo, setMotivo] = useState<string | null>(null)
  const [comentario, setComentario] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [cancelledUntil, setCancelledUntil] = useState<string | null>(null)
  const [localOnly, setLocalOnly] = useState(false)

  const handleCancel = useCallback(async () => {
    if (!motivo || !subscription?.stripeSubscriptionId || !session?.access_token) return
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/stripe/cancel-subscription', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          subscriptionId: subscription.stripeSubscriptionId,
          feedback: motivo,
          comment: comentario.trim() || undefined,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Error al cancelar suscripción')
      setCancelledUntil(
        data.current_period_end ? new Date(data.current_period_end * 1000).toISOString() : null,
      )
      setLocalOnly(!!data.local_only)
      setSuccess(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cancelar suscripción')
    } finally {
      setLoading(false)
    }
  }, [motivo, comentario, subscription?.stripeSubscriptionId, session?.access_token])

  if (success) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center py-20 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-lima/20">
          <IconCircleCheck size={32} className="text-lima-700" />
        </div>
        <h1 className="mt-4 font-montserrat text-2xl font-bold">Suscripción cancelada</h1>
        <p className="mt-2 text-carbon/60">
          {localOnly ? (
            <>Tu acceso al plan {currentPlanData?.nombre} terminó de inmediato.</>
          ) : (
            <>
              Seguirás teniendo acceso a tu plan {currentPlanData?.nombre} hasta el{' '}
              <span className="font-semibold text-carbon">
                {formatFecha(cancelledUntil) || 'final de tu periodo actual'}
              </span>
              . Después no se te cobrará de nuevo.
            </>
          )}
        </p>
        <Button className="mt-6" onClick={() => router.push('/perfil')}>
          Volver a mi negocio
        </Button>
      </div>
    )
  }

  return (
    <div className="mx-auto flex max-w-lg flex-col gap-6">
      <div>
        <button
          onClick={() => router.push('/perfil')}
          className="mb-4 inline-flex items-center gap-1 text-sm text-carbon/50 hover:text-carbon"
        >
          <IconArrowLeft size={16} />
          Volver
        </button>
        <h1 className="font-montserrat text-2xl font-bold">Cancelar suscripción</h1>
        <p className="mt-1 text-sm text-carbon/60">
          Sentimos que te vayas. Cuéntanos por qué para poder mejorar.
        </p>
      </div>

      <div className="rounded-2xl border border-arena-dark bg-white p-5">
        <p className="text-xs font-medium uppercase tracking-wider text-carbon/40">Tu plan actual</p>
        <p className="mt-1 font-montserrat text-lg font-bold">
          {currentPlanData?.nombre} · ${currentPlanData?.precio.toLocaleString('es-MX')}/mes
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <p className="text-sm font-semibold">¿Cuál es el motivo principal?</p>
        {MOTIVOS.map((m) => (
          <label
            key={m.value}
            className={`flex cursor-pointer items-center gap-3 rounded-xl border-2 px-4 py-3 text-sm transition-colors ${
              motivo === m.value
                ? 'border-carbon bg-carbon/5 font-semibold'
                : 'border-arena-dark hover:border-carbon/30'
            }`}
          >
            <input
              type="radio"
              name="motivo"
              value={m.value}
              checked={motivo === m.value}
              onChange={() => setMotivo(m.value)}
              className="h-4 w-4 accent-carbon"
            />
            {m.label}
          </label>
        ))}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="comentario" className="text-sm font-semibold">
          ¿Algo más que quieras contarnos? <span className="font-normal text-carbon/40">(opcional)</span>
        </label>
        <textarea
          id="comentario"
          value={comentario}
          onChange={(e) => setComentario(e.target.value)}
          rows={3}
          className="rounded-xl border-2 border-arena-dark px-4 py-3 text-sm outline-none focus:border-carbon/40"
          placeholder="Cuéntanos más..."
        />
      </div>

      {subscription?.periodoFin && (
        <div className="rounded-xl bg-arena px-4 py-3 text-sm text-carbon/70">
          Seguirás teniendo acceso hasta el{' '}
          <span className="font-semibold text-carbon">{formatFecha(subscription.periodoFin)}</span>.
          No se te cobrará de nuevo después de esa fecha.
        </div>
      )}

      {error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>
      )}

      <div className="flex items-center gap-3">
        <Button onClick={() => router.push('/perfil')} disabled={loading}>
          Mantener plan
        </Button>
        <Button
          variant="outline"
          onClick={handleCancel}
          loading={loading}
          disabled={!motivo}
        >
          Cancelar suscripción
        </Button>
      </div>
    </div>
  )
}
