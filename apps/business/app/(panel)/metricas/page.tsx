'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  IconTrendingUp,
  IconCalendarStats,
  IconUsers,
  IconTicket,
  IconLock,
  IconCrown,
  IconGenderBigender,
  IconCake,
  IconUserPlus,
  IconClock,
  IconTrophy,
  IconRepeat,
  IconBulb,
  IconFileTypePdf,
  IconFileSpreadsheet,
  IconHammer,
} from '@tabler/icons-react'
import { AreaChart, BarChart, Donut } from '../../../components/Charts'
import { useStore } from '../../../lib/store'

type Range = 'dia' | 'mes'

// Todo en esta página arranca en cero — nada de cifras de muestra. Se llena
// con datos reales según el negocio vaya teniendo actividad.
const ZERO_WEEKDAY = ['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((label) => ({ label, value: 0 }))
const ZERO_AGE = ['18-24', '25-34', '35-44', '45-54', '55+'].map((label) => ({ label, value: 0 }))
const ZERO_HOURLY = ['9h', '11h', '13h', '15h', '17h', '19h', '21h'].map((label) => ({ label, value: 0 }))
const ZERO_GENDER = [
  { label: 'Mujeres', value: 0, color: '#CDD917' },
  { label: 'Hombres', value: 0, color: '#2B2B23' },
  { label: 'Otro', value: 0, color: '#D6D0C4' },
]
const ZERO_RETURNING = [
  { label: 'Nuevos', value: 0, color: '#CDD917' },
  { label: 'Recurrentes', value: 0, color: '#2B2B23' },
]

const MONTH_LABELS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']

function zeroDailySeries(): { label: string; value: number }[] {
  const today = new Date()
  return Array.from({ length: 14 }, (_, i) => {
    const d = new Date(today)
    d.setDate(today.getDate() - (13 - i))
    return { label: `${d.getDate()}/${d.getMonth() + 1}`, value: 0 }
  })
}

function zeroMonthlySeries(): { label: string; value: number }[] {
  const today = new Date()
  return Array.from({ length: 6 }, (_, i) => {
    const d = new Date(today)
    d.setMonth(today.getMonth() - (5 - i))
    return { label: MONTH_LABELS[d.getMonth()] || '', value: 0 }
  })
}

function BuildingBanner() {
  return (
    <div className="flex items-center gap-3 rounded-card border border-lima/30 bg-lima/10 px-4 py-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-lima/20">
        <IconHammer size={16} className="text-lima-700" />
      </span>
      <p className="text-sm text-carbon/70">
        <span className="font-semibold text-carbon">Estamos construyendo tus métricas reales.</span>{' '}
        Por ahora estos espacios arrancan en cero — se irán llenando con tu actividad real.
      </p>
    </div>
  )
}

export default function MetricasPage() {
  const { negocio } = useStore()
  const [range, setRange] = useState<Range>('mes')

  // Básico: no metrics access.
  if (negocio.plan === 'basico') return <LockedMetrics />

  const series = range === 'dia' ? zeroDailySeries() : zeroMonthlySeries()
  const total = 0
  const best = series[series.length - 1] ?? { label: '', value: 0 }
  const growth = 0

  const summary = [
    { label: range === 'dia' ? 'Visitas (14 días)' : 'Visitas (6 meses)', value: `${total}`, icon: IconUsers },
    { label: range === 'dia' ? 'Mejor día' : 'Mejor mes', value: '0', sub: best.label, icon: IconCalendarStats },
    { label: range === 'dia' ? 'vs día previo' : 'vs mes previo', value: `${growth}%`, icon: IconTrendingUp, accent: true },
    { label: 'Promedio', value: '0', icon: IconTicket },
  ]

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-montserrat text-2xl font-extrabold">Métricas</h1>
        <p className="text-sm text-carbon/60">Cómo crece tu negocio con enplan.</p>
      </div>

      <BuildingBanner />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {summary.map((m) => (
          <div key={m.label} className="rounded-card bg-white p-4 shadow-card">
            <m.icon size={18} className="text-lima-700" />
            <div className="mt-2 font-montserrat text-2xl font-extrabold leading-none">{m.value}</div>
            <div className="mt-1 text-xs font-medium text-carbon/50">
              {m.label}
              {m.sub ? ` · ${m.sub}` : ''}
            </div>
          </div>
        ))}
      </div>

      {/* Growth chart */}
      <div className="rounded-card bg-white p-5 shadow-card">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="font-montserrat text-lg font-bold">Crecimiento de visitas</h2>
            <p className="text-sm text-carbon/50">
              {range === 'dia' ? 'Últimos 14 días' : 'Últimos 6 meses'}
            </p>
          </div>
          <div className="flex rounded-chip bg-arena p-1">
            {(['dia', 'mes'] as Range[]).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRange(r)}
                className={`rounded-chip px-3 py-1.5 text-sm font-semibold transition-colors ${
                  range === r ? 'bg-carbon text-white' : 'text-carbon/60'
                }`}
              >
                {r === 'dia' ? 'Día' : 'Mes'}
              </button>
            ))}
          </div>
        </div>
        <AreaChart data={series} />
      </div>

      {/* Weekday distribution */}
      <div className="rounded-card bg-white p-5 shadow-card">
        <h2 className="font-montserrat text-lg font-bold">Visitas por día de la semana</h2>
        <p className="mb-4 text-sm text-carbon/50">Tu mejor día para promover ofertas</p>
        <BarChart data={ZERO_WEEKDAY} />
      </div>

      {/* Premium: advanced audience demographics */}
      {negocio.plan === 'premium' ? <AdvancedMetrics /> : <PremiumTeaser />}
    </div>
  )
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2 pt-2">
      <h2 className="font-montserrat text-lg font-bold">{children}</h2>
      <span className="inline-flex items-center gap-1 rounded-full bg-carbon px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-lima">
        <IconCrown size={12} /> Premium
      </span>
    </div>
  )
}

function AdvancedMetrics() {
  const { promos, negocio } = useStore()
  const perf = promos.map((p) => ({ titulo: p.titulo, activaciones: 0, validadas: 0, conv: 0 }))

  return (
    <div className="flex flex-col gap-4">
      {/* Export */}
      <div className="flex items-center justify-between">
        <SectionTitle>Tu público</SectionTitle>
        <div className="hidden gap-2 sm:flex">
          <ExportButtons />
        </div>
      </div>
      <div className="flex gap-2 sm:hidden">
        <ExportButtons />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-card bg-white p-5 shadow-card">
          <div className="mb-4 flex items-center gap-2">
            <IconGenderBigender size={18} className="text-lima-700" />
            <h3 className="font-montserrat font-bold">Sexo</h3>
          </div>
          <Donut segments={ZERO_GENDER} />
        </div>
        <div className="rounded-card bg-white p-5 shadow-card">
          <div className="mb-4 flex items-center gap-2">
            <IconUserPlus size={18} className="text-lima-700" />
            <h3 className="font-montserrat font-bold">Nuevos vs recurrentes</h3>
          </div>
          <Donut segments={ZERO_RETURNING} />
        </div>
      </div>

      <div className="rounded-card bg-white p-5 shadow-card">
        <div className="mb-4 flex items-center gap-2">
          <IconCake size={18} className="text-lima-700" />
          <h3 className="font-montserrat font-bold">Edad de tu público</h3>
        </div>
        <BarChart data={ZERO_AGE} />
      </div>

      {/* Behavior */}
      <SectionTitle>Comportamiento</SectionTitle>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-card bg-white p-5 shadow-card">
          <div className="mb-4 flex items-center gap-2">
            <IconClock size={18} className="text-lima-700" />
            <h3 className="font-montserrat font-bold">Horas pico</h3>
          </div>
          <BarChart data={ZERO_HOURLY} />
        </div>
        <div className="flex flex-col rounded-card bg-white p-5 shadow-card">
          <div className="mb-4 flex items-center gap-2">
            <IconRepeat size={18} className="text-lima-700" />
            <h3 className="font-montserrat font-bold">Tasa de retorno</h3>
          </div>
          <div className="flex flex-1 flex-col justify-center">
            <div className="font-montserrat text-5xl font-extrabold text-carbon">0%</div>
            <p className="mt-1 text-sm text-carbon/60">
              de tus clientes vuelven en los últimos 30 días
            </p>
            <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-arena-dark/40">
              <div className="h-full rounded-full bg-lima" style={{ width: '0%' }} />
            </div>
          </div>
        </div>
      </div>

      {/* Performance */}
      <SectionTitle>Rendimiento</SectionTitle>

      {/* Category ranking */}
      <div className="rounded-card bg-white p-5 shadow-card">
        <div className="mb-4 flex items-center gap-2">
          <IconTrophy size={18} className="text-lima-700" />
          <h3 className="font-montserrat font-bold">Tu ranking</h3>
        </div>
        <div className="mb-1 flex items-baseline gap-2">
          <span className="font-montserrat text-4xl font-extrabold text-carbon">#0</span>
          <span className="text-sm text-carbon/60">
            de 0 {negocio.categoria} en Aguascalientes
          </span>
        </div>
        <p className="text-sm text-carbon/40">Aún no hay suficientes visitas para calcular tu posición.</p>
      </div>

      {/* Per-promo performance */}
      <div className="rounded-card bg-white p-5 shadow-card">
        <div className="mb-4 flex items-center gap-2">
          <IconTicket size={18} className="text-lima-700" />
          <h3 className="font-montserrat font-bold">Rendimiento por promoción</h3>
        </div>
        {perf.length === 0 ? (
          <p className="text-sm text-carbon/50">Aún no tienes promociones con datos.</p>
        ) : (
          <div className="flex flex-col gap-4">
            {perf.map((p) => (
              <div key={p.titulo}>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-semibold text-carbon">{p.titulo}</span>
                  <span className="shrink-0 text-xs text-carbon/50">
                    {p.validadas}/{p.activaciones} · {p.conv}% conv.
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-arena-dark/40">
                  <div className="h-full rounded-full bg-lima" style={{ width: `${p.conv}%` }} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Insights */}
      <SectionTitle>Insights</SectionTitle>
      <div className="flex items-start gap-3 rounded-card border-l-4 border-lima bg-white p-4 shadow-card">
        <IconBulb size={20} className="mt-0.5 shrink-0 text-lima-700" />
        <p className="text-sm text-carbon/80">
          Todavía no hay suficientes datos para generar recomendaciones. Vuelve cuando tengas más visitas.
        </p>
      </div>
    </div>
  )
}

function ExportButtons() {
  return (
    <>
      <button
        type="button"
        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-chip border border-arena-dark bg-white px-3 py-2 text-sm font-semibold text-carbon hover:bg-arena sm:flex-none"
      >
        <IconFileTypePdf size={16} /> PDF
      </button>
      <button
        type="button"
        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-chip border border-arena-dark bg-white px-3 py-2 text-sm font-semibold text-carbon hover:bg-arena sm:flex-none"
      >
        <IconFileSpreadsheet size={16} /> Excel
      </button>
    </>
  )
}

function PremiumTeaser() {
  return (
    <div className="relative overflow-hidden rounded-card border border-carbon/10 bg-white p-6 shadow-card">
      <div className="pointer-events-none absolute inset-0 flex items-end gap-2 p-6 opacity-[0.07]">
        {[40, 70, 55, 90, 60].map((h, i) => (
          <div key={i} className="flex-1 rounded-t bg-carbon" style={{ height: `${h}%` }} />
        ))}
      </div>
      <div className="relative">
        <span className="inline-flex items-center gap-1 rounded-full bg-carbon px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-lima">
          <IconCrown size={12} /> Premium
        </span>
        <h3 className="mt-3 font-montserrat text-lg font-bold">Conoce a tu público a fondo</h3>
        <p className="mt-1 max-w-md text-sm text-carbon/60">
          Sube a Premium y descubre el <b>sexo</b>, la <b>edad</b> y cuántos clientes son
          <b> nuevos vs recurrentes</b>. Toma mejores decisiones sobre qué promociones lanzar y a quién.
        </p>
        <Link
          href="/perfil"
          className="mt-4 inline-flex items-center gap-1.5 rounded-chip bg-carbon px-4 py-2 text-sm font-semibold text-white"
        >
          <IconCrown size={16} /> Subir a Premium
        </Link>
      </div>
    </div>
  )
}

/** Wraps a chart card, showing it blurred with a padlock overlay. */
function Locked({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative overflow-hidden rounded-card">
      <div className="pointer-events-none select-none opacity-70 blur-[3px]">{children}</div>
      <div className="absolute inset-0 flex items-center justify-center bg-white/20">
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-carbon text-white shadow-card">
          <IconLock size={20} />
        </span>
      </div>
    </div>
  )
}

function LockedMetrics() {
  const monthly = zeroMonthlySeries()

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

      <BuildingBanner />

      {/* Locked previews of the real charts */}
      <Locked>
        <div className="rounded-card bg-white p-5 shadow-card">
          <h2 className="mb-1 font-montserrat text-lg font-bold">Crecimiento de visitas</h2>
          <p className="mb-4 text-sm text-carbon/50">Últimos 6 meses</p>
          <AreaChart data={monthly} />
        </div>
      </Locked>

      <Locked>
        <div className="rounded-card bg-white p-5 shadow-card">
          <h2 className="mb-1 font-montserrat text-lg font-bold">Visitas por día de la semana</h2>
          <p className="mb-4 text-sm text-carbon/50">Tu mejor día para promover</p>
          <BarChart data={ZERO_WEEKDAY} />
        </div>
      </Locked>

      <div className="grid gap-5 sm:grid-cols-2">
        <Locked>
          <div className="rounded-card bg-white p-5 shadow-card">
            <div className="mb-4 flex items-center gap-2">
              <IconGenderBigender size={18} className="text-lima-700" />
              <h3 className="font-montserrat font-bold">Sexo</h3>
            </div>
            <Donut segments={ZERO_GENDER} />
          </div>
        </Locked>
        <Locked>
          <div className="rounded-card bg-white p-5 shadow-card">
            <div className="mb-4 flex items-center gap-2">
              <IconClock size={18} className="text-lima-700" />
              <h3 className="font-montserrat font-bold">Horas pico</h3>
            </div>
            <BarChart data={ZERO_HOURLY} />
          </div>
        </Locked>
      </div>

      <Locked>
        <div className="rounded-card bg-white p-5 shadow-card">
          <div className="mb-4 flex items-center gap-2">
            <IconCake size={18} className="text-lima-700" />
            <h3 className="font-montserrat font-bold">Edad de tu público</h3>
          </div>
          <BarChart data={ZERO_AGE} />
        </div>
      </Locked>
    </div>
  )
}
