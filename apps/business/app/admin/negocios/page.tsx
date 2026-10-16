'use client'

import { useMemo, useState } from 'react'
import { useAdminData } from '../useAdminData'
import { EmailComposer } from '../EmailComposer'

export default function AdminNegociosPage() {
  const { users, negocios, suscripciones, loading } = useAdminData()
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [composing, setComposing] = useState(false)

  const rows = useMemo(() => {
    const usersById = new Map(users.map((u) => [u.id, u]))
    const subByEmail = new Map(suscripciones.map((s) => [s.email, s]))
    return negocios.map((n) => {
      const owner = usersById.get(n.user_id)
      const sub = owner ? subByEmail.get(owner.email) : undefined
      return {
        ...n,
        email: owner?.email ?? '—',
        subEstado: sub?.estado ?? '—',
        subPlan: sub?.plan ?? '—',
      }
    })
  }, [negocios, users, suscripciones])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return rows
    return rows.filter(
      (r) => r.nombre.toLowerCase().includes(q) || r.email.toLowerCase().includes(q),
    )
  }, [rows, query])

  const toggle = (email: string) => {
    if (email === '—') return
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(email)) next.delete(email)
      else next.add(email)
      return next
    })
  }

  if (loading) return <p className="text-sm text-carbon/50">Cargando...</p>

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-montserrat text-xl font-bold">Negocios ({filtered.length})</h1>
        <button
          onClick={() => setComposing(true)}
          disabled={selected.size === 0}
          className="rounded-full bg-lima px-4 py-2 text-sm font-semibold text-carbon disabled:opacity-40"
        >
          Enviar correo ({selected.size})
        </button>
      </div>

      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Buscar por nombre o correo..."
        className="w-full rounded-xl border border-arena-dark bg-white px-4 py-2.5 text-sm outline-none focus:border-carbon/40"
      />

      <div className="overflow-x-auto rounded-2xl border border-arena-dark bg-white">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-arena-dark text-xs uppercase text-carbon/40">
              <th className="px-4 py-3"></th>
              <th className="px-4 py-3">Negocio</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Categoría</th>
              <th className="px-4 py-3">Activo</th>
              <th className="px-4 py-3">Plan (negocio)</th>
              <th className="px-4 py-3">Plan (suscripción)</th>
              <th className="px-4 py-3">Estado sub.</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((n) => (
              <tr key={n.id} className={`border-b border-arena-dark/50 last:border-0 ${!n.activo ? 'bg-red-50' : ''}`}>
                <td className="px-4 py-3">
                  <input
                    type="checkbox"
                    checked={selected.has(n.email)}
                    onChange={() => toggle(n.email)}
                    disabled={n.email === '—'}
                  />
                </td>
                <td className={`px-4 py-3 ${!n.activo ? 'font-semibold text-red-700' : ''}`}>{n.nombre}</td>
                <td className="px-4 py-3">{n.email}</td>
                <td className="px-4 py-3">{n.categoria}</td>
                <td className={`px-4 py-3 ${!n.activo ? 'font-semibold text-red-700' : ''}`}>
                  {n.activo ? 'Sí' : 'No, inactivo'}
                </td>
                <td className="px-4 py-3">{n.plan}</td>
                <td className={`px-4 py-3 ${n.subPlan !== n.plan && n.subPlan !== '—' ? 'font-semibold text-orange-600' : ''}`}>
                  {n.subPlan}
                </td>
                <td className="px-4 py-3">{n.subEstado}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <p className="px-4 py-6 text-center text-sm text-carbon/40">Sin resultados.</p>
        )}
      </div>

      {composing && (
        <EmailComposer to={Array.from(selected)} onClose={() => setComposing(false)} />
      )}
    </div>
  )
}
