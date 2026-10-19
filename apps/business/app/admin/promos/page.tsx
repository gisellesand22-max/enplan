'use client'

import { useMemo, useState } from 'react'
import { useAdminData } from '../useAdminData'

export default function AdminPromosPage() {
  const { negocios, promociones, loading } = useAdminData()
  const [query, setQuery] = useState('')

  const rows = useMemo(() => {
    const negociosById = new Map(negocios.map((n) => [n.id, n]))
    return promociones.map((p) => ({
      ...p,
      negocioNombre: negociosById.get(p.negocio_id)?.nombre ?? '—',
    }))
  }, [negocios, promociones])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return rows
    return rows.filter(
      (r) => r.titulo.toLowerCase().includes(q) || r.negocioNombre.toLowerCase().includes(q),
    )
  }, [rows, query])

  const activas = rows.filter((r) => r.activa).length

  if (loading) return <p className="text-sm text-carbon/50">Cargando...</p>

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="font-montserrat text-xl font-bold">Promos ({filtered.length})</h1>
        <p className="text-sm text-carbon/50">{activas} activas · {rows.length - activas} pausadas</p>
      </div>

      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Buscar por título o negocio..."
        className="w-full rounded-xl border border-arena-dark bg-white px-4 py-2.5 text-sm outline-none focus:border-carbon/40"
      />

      <div className="overflow-x-auto rounded-2xl border border-arena-dark bg-white">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-arena-dark text-xs uppercase text-carbon/40">
              <th className="px-4 py-3">Negocio</th>
              <th className="px-4 py-3">Promo</th>
              <th className="px-4 py-3">Tipo</th>
              <th className="px-4 py-3">Valor</th>
              <th className="px-4 py-3">Estado</th>
              <th className="px-4 py-3">Vigencia</th>
              <th className="px-4 py-3">Creada</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => (
              <tr key={p.id} className={`border-b border-arena-dark/50 last:border-0 ${!p.activa ? 'bg-arena/60' : ''}`}>
                <td className="px-4 py-3">{p.negocioNombre}</td>
                <td className="px-4 py-3">{p.titulo}</td>
                <td className="px-4 py-3">{p.tipo}</td>
                <td className="px-4 py-3">{p.valor ?? '—'}</td>
                <td className={`px-4 py-3 ${p.activa ? 'text-lima-700 font-semibold' : 'text-carbon/40'}`}>
                  {p.activa ? 'Activa' : 'Pausada'}
                </td>
                <td className="px-4 py-3 text-carbon/50">
                  {p.fecha_inicio ? new Date(p.fecha_inicio).toLocaleDateString('es-MX') : '—'}
                  {p.fecha_fin ? ` – ${new Date(p.fecha_fin).toLocaleDateString('es-MX')}` : ''}
                </td>
                <td className="px-4 py-3 text-carbon/50">
                  {new Date(p.created_at).toLocaleDateString('es-MX')}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <p className="px-4 py-6 text-center text-sm text-carbon/40">Sin resultados.</p>
        )}
      </div>
    </div>
  )
}
