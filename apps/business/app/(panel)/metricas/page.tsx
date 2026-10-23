'use client'

import Link from 'next/link'
import { IconChartBar, IconLock, IconCrown } from '@tabler/icons-react'
import { useStore } from '../../../lib/store'

export default function MetricasPage() {
  const { negocio } = useStore()

  if (negocio.plan === 'basico') return <LockedMetrics />

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-montserrat text-2xl font-extrabold">Métricas</h1>
        <p className="text-sm text-carbon/60">Cómo crece tu negocio con enplan.</p>
      </div>

      <ComingSoon />
    </div>
  )
}

function ComingSoon() {
  return (
    <div className="flex flex-col items-center gap-3 rounded-card bg-white p-10 text-center shadow-card">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-arena">
        <IconChartBar size={22} className="text-carbon/40" />
      </span>
      <h2 className="font-montserrat text-lg font-bold">Estamos construyendo tus métricas reales</h2>
      <p className="max-w-sm text-sm text-carbon/50">
        En cuanto tengas visitas registradas, aquí verás tus números de verdad — crecimiento,
        horarios pico y más. Nada de cifras de muestra.
      </p>
    </div>
  )
}

function LockedMetrics() {
  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="font-montserrat text-2xl font-extrabold">Métricas</h1>
        <p className="text-sm text-carbon/60">Mide el crecimiento de tu negocio.</p>
      </div>

      {/* Upsell banner */}
      <div className="rounded-card bg-carbon p-5 text-white">
        <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-lima text-carbon">
              <IconLock size={20} />
            </span>
            <div>
              <p className="font-montserrat font-bold">Tus métricas están bloqueadas</p>
              <p className="text-sm text-white/60">
                Con el plan Básico ves tu panel de inicio. Sube de plan para desbloquear estas
                gráficas.
              </p>
            </div>
          </div>
          <Link
            href="/perfil"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-chip bg-lima px-5 py-2.5 text-sm font-semibold text-carbon"
          >
            <IconCrown size={16} /> Ver planes
          </Link>
        </div>
      </div>

      <ComingSoon />
    </div>
  )
}
