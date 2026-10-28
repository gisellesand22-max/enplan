'use client'

import { useEffect, useState } from 'react'
import { useAdminData } from './useAdminData'
import { useAuth } from '../../lib/auth'

function StatCard({ label, value, highlight = false }: { label: string; value: number | string; highlight?: boolean }) {
  return (
    <div className={`rounded-2xl border p-5 ${highlight ? 'border-lima bg-lima/10' : 'border-arena-dark bg-white'}`}>
      <p className="text-xs font-medium uppercase tracking-wider text-carbon/40">{label}</p>
      <p className="mt-1 font-montserrat text-2xl font-bold text-carbon">{value}</p>
    </div>
  )
}

function formatMXN(cents: number) {
  return (cents / 100).toLocaleString('es-MX', { style: 'currency', currency: 'MXN' })
}

export default function AdminOverviewPage() {
  const { users, negocios, suscripciones, promociones, activaciones, guardados, shareEvents, loading } = useAdminData()
  const { session } = useAuth()
  const [stripeStats, setStripeStats] = useState<{
    totalPaidCents: number
    paidInvoicesCount: number
    realActiveSubscriptions: number
    realTrialingSubscriptions: number
  } | null>(null)

  useEffect(() => {
    if (!session?.access_token) return
    fetch('/api/admin/stripe-stats', {
      headers: { Authorization: `Bearer ${session.access_token}` },
    })
      .then((r) => r.json())
      .then(setStripeStats)
      .catch(() => {})
  }, [session?.access_token])

  if (loading) {
    return <p className="text-sm text-carbon/50">Cargando...</p>
  }

  const consumidores = users.filter((u) => u.role === 'consumidor').length
  const negociosUsers = users.filter((u) => u.role === 'negocio').length
  const activos = negocios.filter((n) => n.activo).length
  const inactivos = negocios.filter((n) => !n.activo).length
  const suscripcionesActivas = suscripciones.filter((s) => ['activa', 'trial', 'active', 'trialing'].includes(s.estado)).length
  const promosActivas = promociones.filter((p) => p.activa).length
  const canjesUsados = activaciones.filter((a) => a.estado === 'usada').length
  const comparticionesPromo = shareEvents.filter((s) => s.tipo === 'promo').length
  const comparticionesReferido = shareEvents.filter((s) => s.tipo === 'referido').length

  const porPlan: Record<string, number> = {}
  suscripciones.forEach((s) => { porPlan[s.plan] = (porPlan[s.plan] ?? 0) + 1 })

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="font-montserrat text-xl font-bold">Resumen</h1>
        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <StatCard label="Usuarios" value={users.length} />
          <StatCard label="Consumidores" value={consumidores} />
          <StatCard label="Negocios (cuentas)" value={negociosUsers} />
          <StatCard label="Negocios activos" value={activos} />
          <StatCard label="Negocios inactivos" value={inactivos} />
          <StatCard label="Suscripciones (incl. prueba)" value={suscripcionesActivas} />
          <StatCard label="Promos totales" value={promociones.length} />
          <StatCard label="Promos activas" value={promosActivas} />
          <StatCard label="Canjes totales" value={activaciones.length} />
          <StatCard label="Canjes usados" value={canjesUsados} />
          <StatCard label="Guardados" value={guardados.length} />
          <StatCard label="Compartidos (promo)" value={comparticionesPromo} />
          <StatCard label="Compartidos (referido)" value={comparticionesReferido} />
          {Object.entries(porPlan).map(([plan, count]) => (
            <StatCard key={plan} label={`Plan ${plan}`} value={count} />
          ))}
        </div>
      </div>

      <div>
        <h2 className="font-montserrat text-lg font-bold">Ingresos reales (Stripe)</h2>
        <p className="mt-1 text-xs text-carbon/40">
          Solo cuenta dinero real cobrado por Stripe — no incluye cuentas de prueba ni negocios gratis que diste de alta manualmente.
        </p>
        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {stripeStats ? (
            <>
              <StatCard label="Total cobrado" value={formatMXN(stripeStats.totalPaidCents)} highlight />
              <StatCard label="Pagos recibidos" value={stripeStats.paidInvoicesCount} />
              <StatCard label="Negocios pagando (activos)" value={stripeStats.realActiveSubscriptions} />
              <StatCard label="Negocios en prueba real" value={stripeStats.realTrialingSubscriptions} />
            </>
          ) : (
            <p className="text-sm text-carbon/50">Cargando datos de Stripe...</p>
          )}
        </div>
      </div>
    </div>
  )
}
