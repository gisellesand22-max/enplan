'use client'

import { useMemo, useState } from 'react'
import { useAdminData } from '../useAdminData'
import { EmailComposer } from '../EmailComposer'

export default function AdminUsuariosPage() {
  const { users, loading } = useAdminData()
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [composing, setComposing] = useState(false)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return users
    return users.filter(
      (u) => u.email.toLowerCase().includes(q) || (u.nombre ?? '').toLowerCase().includes(q),
    )
  }, [users, query])

  const toggle = (email: string) => {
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
        <h1 className="font-montserrat text-xl font-bold">Usuarios ({filtered.length})</h1>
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
        placeholder="Buscar por correo o nombre..."
        className="w-full rounded-xl border border-arena-dark bg-white px-4 py-2.5 text-sm outline-none focus:border-carbon/40"
      />

      <div className="overflow-x-auto rounded-2xl border border-arena-dark bg-white">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-arena-dark text-xs uppercase text-carbon/40">
              <th className="px-4 py-3"></th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Nombre</th>
              <th className="px-4 py-3">Rol</th>
              <th className="px-4 py-3">Plan</th>
              <th className="px-4 py-3">Registrado</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((u) => (
              <tr key={u.id} className="border-b border-arena-dark/50 last:border-0">
                <td className="px-4 py-3">
                  <input
                    type="checkbox"
                    checked={selected.has(u.email)}
                    onChange={() => toggle(u.email)}
                  />
                </td>
                <td className="px-4 py-3">{u.email}</td>
                <td className="px-4 py-3">{u.nombre ?? '—'}</td>
                <td className="px-4 py-3">{u.role}</td>
                <td className="px-4 py-3">{u.plan_consumidor ?? '—'}</td>
                <td className="px-4 py-3 text-carbon/50">
                  {new Date(u.created_at).toLocaleDateString('es-MX')}
                </td>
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
