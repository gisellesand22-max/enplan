'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { IconCreditCard, IconExternalLink, IconLoader2, IconLock } from '@tabler/icons-react'
import { Button, Input } from '@enplan/ui'
import { useStore } from '../../../lib/store'
import { useAuth } from '../../../lib/auth'
import { supabase } from '../../../lib/supabase'
import { PLANES } from '../../../lib/demo'

export default function PlanPage() {
  const { negocio, setPlan } = useStore()
  const { session, subscription } = useAuth()
  const [portalLoading, setPortalLoading] = useState(false)
  const [cancelLoading, setCancelLoading] = useState(false)
  const [cancelConfirm, setCancelConfirm] = useState(false)
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordLoading, setPasswordLoading] = useState(false)
  const [passwordMsg, setPasswordMsg] = useState<{ type: 'ok' | 'error'; text: string } | null>(null)
  const [cancelMsg, setCancelMsg] = useState<string | null>(null)

  const stripeCustomerId = subscription?.stripeCustomerId ?? null
  const stripeSubscriptionId = subscription?.stripeSubscriptionId ?? null
  const authToken = session?.access_token

  useEffect(() => {
    if (subscription?.plan && subscription.plan !== negocio.plan) {
      setPlan(subscription.plan)
    }
  }, [subscription?.plan, negocio.plan, setPlan])

  async function openPortal() {
    if (!stripeCustomerId) return
    setPortalLoading(true)
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' }
      if (authToken) headers['Authorization'] = `Bearer ${authToken}`
      const res = await fetch('/api/stripe/portal', {
        method: 'POST',
        headers,
        body: JSON.stringify({ customerId: stripeCustomerId }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      window.location.href = data.url
    } catch {
      setPortalLoading(false)
    }
  }

  async function handlePasswordChange(e: React.FormEvent) {
    e.preventDefault()
    if (newPassword.length < 8) {
      setPasswordMsg({ type: 'error', text: 'Mínimo 8 caracteres' })
      return
    }
    if (newPassword !== confirmPassword) {
      setPasswordMsg({ type: 'error', text: 'Las contraseñas no coinciden' })
      return
    }
    if (!supabase) {
      setPasswordMsg({ type: 'error', text: 'Auth no configurado' })
      return
    }
    setPasswordLoading(true)
    setPasswordMsg(null)
    const { error } = await supabase.auth.updateUser({ password: newPassword })
    if (error) {
      setPasswordMsg({ type: 'error', text: error.message })
    } else {
      setPasswordMsg({ type: 'ok', text: 'Contraseña actualizada' })
      setNewPassword('')
      setConfirmPassword('')
    }
    setPasswordLoading(false)
  }

  return (
    <div className="flex flex-col gap-8">
      <h1 className="font-montserrat text-2xl font-bold">Tu plan</h1>

      <div>
        <p className="mb-3 text-sm text-carbon/45">
          Cobro automático mensual gestionado por Stripe. Cambia o cancela
          cuando quieras.
        </p>

        {/* Current plan summary */}
        <div className="flex items-center justify-between rounded-2xl border-2 border-carbon bg-white p-5 shadow-card">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-montserrat text-lg font-bold">
                Plan {PLANES.find((p) => p.id === negocio.plan)?.nombre}
              </span>
              <span className="rounded-full bg-lima px-2 py-0.5 text-[10px] font-bold uppercase text-carbon">
                Actual
              </span>
            </div>
            <p className="mt-0.5 font-montserrat text-xl font-bold">
              ${PLANES.find((p) => p.id === negocio.plan)?.precio.toLocaleString('es-MX')}
              <span className="text-xs font-medium text-carbon/40"> /mes</span>
            </p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <Link
              href="/cambiar-plan"
              className="rounded-xl bg-lima px-5 py-2.5 text-sm font-semibold text-carbon transition-colors hover:bg-lima-400"
            >
              Cambiar de plan
            </Link>
            <Link
              href="/cancelar-plan"
              className="text-xs font-medium text-carbon/40 underline-offset-2 hover:text-carbon/60 hover:underline"
            >
              Cancelar plan
            </Link>
          </div>
        </div>

        {/* Stripe portal */}
        {stripeCustomerId ? (
          <button
            type="button"
            onClick={openPortal}
            disabled={portalLoading}
            className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-carbon/50 transition-colors hover:text-carbon disabled:opacity-50"
          >
            {portalLoading
              ? <IconLoader2 size={17} className="animate-spin" />
              : <IconCreditCard size={17} />}
            Gestionar método de pago y facturas
            <IconExternalLink size={13} />
          </button>
        ) : (
          <p className="mt-3 flex items-center gap-2 text-sm text-carbon/30">
            <IconCreditCard size={17} />
            Gestión de pagos disponible cuando tu suscripción esté activa
          </p>
        )}

        {/* Cancel subscription */}
        {stripeSubscriptionId && (
          <div className="mt-4">
            {cancelMsg && (
              <p className="mb-2 rounded-lg bg-lima/10 px-3 py-2 text-sm text-carbon">
                {cancelMsg}
              </p>
            )}
            {!cancelConfirm ? (
              <button
                type="button"
                onClick={() => setCancelConfirm(true)}
                className="text-sm font-medium text-red-400 transition-colors hover:text-red-600"
              >
                Cancelar plan
              </button>
            ) : (
              <div className="flex flex-col gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3">
                <p className="text-sm text-carbon">
                  Tu plan seguirá activo hasta el final del periodo de facturación. Después de eso, no se realizarán más cobros.
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => { setCancelConfirm(false); setCancelMsg(null) }}
                    className="rounded-lg px-3 py-1.5 text-sm font-medium text-carbon/50 hover:text-carbon"
                    disabled={cancelLoading}
                  >
                    No, mantener plan
                  </button>
                  <button
                    type="button"
                    disabled={cancelLoading}
                    onClick={async () => {
                      setCancelLoading(true)
                      try {
                        const headers: Record<string, string> = { 'Content-Type': 'application/json' }
                        if (authToken) headers['Authorization'] = `Bearer ${authToken}`
                        const res = await fetch('/api/stripe/cancel-subscription', {
                          method: 'POST',
                          headers,
                          body: JSON.stringify({ subscriptionId: stripeSubscriptionId }),
                        })
                        const data = await res.json()
                        if (!res.ok) throw new Error(data.error)
                        setCancelConfirm(false)
                        setCancelMsg('Tu plan se cancelará al final del periodo actual. No se harán más cobros.')
                      } catch (err) {
                        setCancelMsg(err instanceof Error ? err.message : 'Error al cancelar')
                      } finally {
                        setCancelLoading(false)
                      }
                    }}
                    className="inline-flex items-center gap-2 rounded-lg bg-red-500 px-4 py-1.5 text-sm font-medium text-white hover:bg-red-600 disabled:opacity-50"
                  >
                    {cancelLoading && <IconLoader2 size={14} className="animate-spin" />}
                    Sí, cancelar plan
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Password change */}
      {session && (
        <div className="rounded-2xl bg-white p-6 shadow-card">
          <div className="mb-4 flex items-center gap-2">
            <IconLock size={18} className="text-carbon/40" />
            <h2 className="text-xs font-medium uppercase tracking-wider text-carbon/35">
              Cambiar contraseña
            </h2>
          </div>
          <form onSubmit={handlePasswordChange} className="flex flex-col gap-3">
            <Input
              label="Nueva contraseña"
              type="password"
              placeholder="Mínimo 8 caracteres"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
            <Input
              label="Confirmar contraseña"
              type="password"
              placeholder="Repite la contraseña"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
            {passwordMsg && (
              <p className={`text-sm ${passwordMsg.type === 'ok' ? 'text-green-600' : 'text-red-500'}`}>
                {passwordMsg.text}
              </p>
            )}
            <Button type="submit" fullWidth loading={passwordLoading}>
              Actualizar contraseña
            </Button>
          </form>
        </div>
      )}
    </div>
  )
}
