'use client'

import { useCallback, useEffect, useState } from 'react'
import { IconRubberStamp, IconUsers, IconCheck, IconClock } from '@tabler/icons-react'
import { useStore } from '../../../lib/store'
import { supabase } from '../../../lib/supabase'

type Pendiente = {
  id: string
  nombre: string
  promo_titulo: string
}

type Cliente = {
  user_nombre: string
  promo_titulo: string
  sellos: number
  sellos_requeridos: number
  ciclos_completados: number
  updated_at: string
}

export default function LealtadPage() {
  const { negocioId } = useStore()
  const [pendientes, setPendientes] = useState<Pendiente[]>([])
  const [clientes, setClientes] = useState<Cliente[]>([])
  const [loading, setLoading] = useState(true)
  const [confirming, setConfirming] = useState<string | null>(null)
  const [celebrando, setCelebrando] = useState<string | null>(null)

  const load = useCallback(async () => {
    if (!supabase || !negocioId) return

    const [{ data: pend }, { data: cli }] = await Promise.all([
      supabase.rpc('get_sellos_pendientes', { p_negocio_id: negocioId }),
      supabase.rpc('get_tarjetas_negocio', { p_negocio_id: negocioId }),
    ])

    setPendientes(
      ((pend as unknown as Array<Record<string, unknown>>) ?? []).map((p) => ({
        id: p.pendiente_id as string,
        nombre: (p.user_nombre as string) ?? 'Cliente',
        promo_titulo: (p.promo_titulo as string) ?? 'Tarjeta de lealtad',
      })),
    )
    setClientes((cli as Cliente[]) ?? [])
    setLoading(false)
  }, [negocioId])

  useEffect(() => {
    load()
    const interval = setInterval(load, 8000)
    return () => clearInterval(interval)
  }, [load])

  async function confirmar(id: string) {
    if (!supabase) return
    setConfirming(id)
    const { data, error } = await supabase.rpc('confirmar_sello', { p_pendiente_id: id })
    setConfirming(null)
    if (error || !data?.success) return
    if (data.tarjeta_completada) {
      setCelebrando(`${data.user_nombre} completó su tarjeta 🎉`)
      setTimeout(() => setCelebrando(null), 4000)
    }
    load()
  }

  const clientesActivos = clientes.filter((c) => c.sellos > 0).length
  const tarjetasCompletadas = clientes.reduce((sum, c) => sum + c.ciclos_completados, 0)

  if (loading) {
    return <p className="text-sm text-carbon/50">Cargando...</p>
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-montserrat text-2xl font-bold">Lealtad</h1>
        <p className="mt-1 text-sm text-carbon/50">
          Confirma las visitas de tus clientes y ve su progreso en la tarjeta de sellos.
        </p>
      </div>

      {celebrando && (
        <div className="rounded-2xl border-2 border-lima bg-lima/10 px-5 py-4 text-center font-montserrat font-bold text-carbon">
          {celebrando}
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-arena-dark bg-white p-5">
          <div className="flex items-center gap-2 text-carbon/40">
            <IconUsers size={16} />
            <p className="text-xs font-medium uppercase tracking-wider">Clientes activos</p>
          </div>
          <p className="mt-1 font-montserrat text-2xl font-bold text-carbon">{clientesActivos}</p>
        </div>
        <div className="rounded-2xl border border-lima bg-lima/10 p-5">
          <div className="flex items-center gap-2 text-carbon/40">
            <IconCheck size={16} />
            <p className="text-xs font-medium uppercase tracking-wider">Tarjetas completadas</p>
          </div>
          <p className="mt-1 font-montserrat text-2xl font-bold text-carbon">{tarjetasCompletadas}</p>
        </div>
      </div>

      <div>
        <h2 className="mb-3 flex items-center gap-2 font-montserrat text-lg font-bold">
          <IconClock size={18} className="text-carbon/40" />
          Visitas por confirmar
        </h2>
        {pendientes.length === 0 ? (
          <p className="rounded-2xl border border-arena-dark bg-white px-4 py-6 text-center text-sm text-carbon/40">
            No hay solicitudes pendientes.
          </p>
        ) : (
          <div className="flex flex-col gap-2">
            {pendientes.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-arena-dark bg-white px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-carbon">{p.nombre}</p>
                  <p className="truncate text-xs text-carbon/45">{p.promo_titulo}</p>
                </div>
                <button
                  type="button"
                  onClick={() => confirmar(p.id)}
                  disabled={confirming === p.id}
                  className="shrink-0 rounded-full bg-lima px-4 py-2 text-sm font-semibold text-carbon transition-colors hover:bg-lima-400 disabled:opacity-50"
                >
                  {confirming === p.id ? 'Confirmando...' : 'Confirmar'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div>
        <h2 className="mb-3 flex items-center gap-2 font-montserrat text-lg font-bold">
          <IconRubberStamp size={18} className="text-carbon/40" />
          Progreso de clientes
        </h2>
        {clientes.length === 0 ? (
          <p className="rounded-2xl border border-arena-dark bg-white px-4 py-6 text-center text-sm text-carbon/40">
            Todavía nadie ha sellado una visita.
          </p>
        ) : (
          <div className="flex flex-col gap-2">
            {clientes.map((c, i) => (
              <div
                key={i}
                className="flex items-center justify-between gap-3 rounded-2xl border border-arena-dark bg-white px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-carbon">{c.user_nombre}</p>
                  <p className="truncate text-xs text-carbon/45">
                    {c.promo_titulo}
                    {c.ciclos_completados > 0 && ` · ${c.ciclos_completados} completada${c.ciclos_completados > 1 ? 's' : ''}`}
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-arena px-3 py-1 text-sm font-bold text-carbon">
                  {c.sellos}/{c.sellos_requeridos}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
