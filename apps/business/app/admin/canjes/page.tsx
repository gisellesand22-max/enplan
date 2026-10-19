'use client'

import { useMemo, useState } from 'react'
import { useAdminData } from '../useAdminData'

const ESTADO_LABEL: Record<string, string> = {
  activa: 'Activa (sin usar)',
  usada: 'Usada',
  expirada: 'Expirada',
}

export default function AdminCanjesPage() {
  const { users, negocios, promociones, activaciones, loading } = useAdminData()
  const [query, setQuery] = useState('')

  const rows = useMemo(() => {
    const usersById = new Map(users.map((u) => [u.id, u]))
    const negociosById = new Map(negocios.map((n) => [n.id, n]))
    const promosById = new Map(promociones.map((p) => [p.id, p]))
    return activaciones.map((a) => ({
      ...a,
      userEmail: usersById.get(a.user_id)?.email ?? '—',
      userNombre: usersById.get(a.user_id)?.nombre ?? '—',
      negocioNombre: negociosById.get(a.negocio_id)?.nombre ?? '—',
      promoTitulo: promosById.get(a.promo_id)?.titulo ?? '—',
    }))
  }, [users, negocios, promociones, activaciones])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return rows
    return rows.filter(
      (r) =>
        r.userEmail.toLowerCase().includes(q) ||
        r.userNombre.toLowerCase().includes(q) ||
        r.negocioNombre.toLowerCase().includes(q) ||
        r.promoTitulo.toLowerCase().includes(q),
    )
  }, [rows, query])

  const usadas = rows.filter((r) => r.estado === 'usada').length
  const totalAhorro = rows.reduce((sum, r) => sum + (r.ahorro_calculado ?? 0), 0)

  if (loading) return <p className="text-sm text-carbon/50">Cargando...</p>

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="font-montserrat text-xl font-bold">Canjes ({filtered.length})</h1>
        <p className="text-sm text-carbon/50">
          {usadas} usadas de {rows.length} · ${totalAhorro.toLocaleString('es-MX')} MXN en ahorro generado
        </p>
      </div>

      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Buscar por usuario, negocio o promo..."
        className="w-full rounded-xl border border-arena-dark bg-white px-4 py-2.5 text-sm outline-none focus:border-carbon/40"
      />

      <div className="overflow-x-auto rounded-2xl border border-arena-dark bg-white">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-arena-dark text-xs uppercase text-carbon/40">
              <th className="px-4 py-3">Usuario</th>
              <th className="px-4 py-3">Negocio</th>
              <th className="px-4 py-3">Promo</th>
              <th className="px-4 py-3">Código</th>
              <th className="px-4 py-3">Estado</th>
              <th className="px-4 py-3">Ahorro</th>
              <th className="px-4 py-3">Activada</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((a) => (
              <tr key={a.id} className="border-b border-arena-dark/50 last:border-0">
                <td className="px-4 py-3">
                  <div>{a.userNombre}</div>
                  <div className="text-xs text-carbon/40">{a.userEmail}</div>
                </td>
                <td className="px-4 py-3">{a.negocioNombre}</td>
                <td className="px-4 py-3">{a.promoTitulo}</td>
                <td className="px-4 py-3 font-mono">{a.codigo_validacion}</td>
                <td className={`px-4 py-3 ${a.estado === 'usada' ? 'text-lima-700 font-semibold' : 'text-carbon/50'}`}>
                  {ESTADO_LABEL[a.estado] ?? a.estado}
                </td>
                <td className="px-4 py-3">{a.ahorro_calculado ? `$${a.ahorro_calculado}` : '—'}</td>
                <td className="px-4 py-3 text-carbon/50">
                  {new Date(a.timestamp_activacion).toLocaleString('es-MX', { dateStyle: 'short', timeStyle: 'short' })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <p className="px-4 py-6 text-center text-sm text-carbon/40">Sin canjes todavía.</p>
        )}
      </div>
    </div>
  )
}
