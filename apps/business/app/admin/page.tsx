'use client'

import { useAdminData } from './useAdminData'

function StatCard({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="rounded-2xl border border-arena-dark bg-white p-5">
      <p className="text-xs font-medium uppercase tracking-wider text-carbon/40">{label}</p>
      <p className="mt-1 font-montserrat text-2xl font-bold text-carbon">{value}</p>
    </div>
  )
}

export default function AdminOverviewPage() {
  const { users, negocios, suscripciones, loading } = useAdminData()

  if (loading) {
    return <p className="text-sm text-carbon/50">Cargando...</p>
  }

  const consumidores = users.filter((u) => u.role === 'consumidor').length
  const negociosUsers = users.filter((u) => u.role === 'negocio').length
  const activos = negocios.filter((n) => n.activo).length
  const suscripcionesActivas = suscripciones.filter((s) => ['activa', 'trial', 'active', 'trialing'].includes(s.estado)).length

  const porPlan: Record<string, number> = {}
  suscripciones.forEach((s) => { porPlan[s.plan] = (porPlan[s.plan] ?? 0) + 1 })

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-montserrat text-xl font-bold">Resumen</h1>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label="Usuarios" value={users.length} />
        <StatCard label="Consumidores" value={consumidores} />
        <StatCard label="Negocios" value={negociosUsers} />
        <StatCard label="Negocios activos" value={activos} />
        <StatCard label="Suscripciones activas" value={suscripcionesActivas} />
        {Object.entries(porPlan).map(([plan, count]) => (
          <StatCard key={plan} label={`Plan ${plan}`} value={count} />
        ))}
      </div>
    </div>
  )
}
