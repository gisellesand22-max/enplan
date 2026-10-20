import { IconCheck } from '@tabler/icons-react'

const enplanPoints = [
  'Visitas verificadas en tiempo real',
  'Dashboard con métricas al instante',
  'Sin contratos ni permanencia',
  'Primer mes completamente gratis',
  'Activa o pausa promos cuando quieras',
  'Soporte directo y personalizado',
  'Resultados medibles desde el día 1',
  'Precio fijo, sin comisiones por venta',
]

export function ComparisonChart() {
  return (
    <section className="section-padding bg-lima/10 relative overflow-hidden">
      <div className="absolute -top-20 -right-20 w-64 h-64 bg-lima/20 rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-0 w-48 h-48 bg-lima/15 rounded-full blur-3xl" />

      <div className="container-landing mx-auto relative">
        <div className="text-center mb-6">
          <span className="inline-flex items-center gap-2 text-sm font-medium text-carbon/50 border border-carbon/10 bg-white/50 backdrop-blur-sm px-4 py-1.5 rounded-full">
            <IconCheck size={14} className="text-lima-700" />
            ¿Por qué enplan.?
          </span>
        </div>
        <h2 className="font-montserrat font-bold text-3xl md:text-4xl text-carbon text-center mb-3">
          Construido diferente, a propósito
        </h2>
        <p className="text-center text-carbon/50 max-w-2xl mx-auto mb-14 text-sm md:text-base">
          Nos enfocamos en lo que otros ignoran. Esto es lo que significa para tu negocio cada día.
        </p>

        <div className="max-w-xl mx-auto">
          <div className="rounded-2xl border border-lima/20 bg-white p-6 md:p-8 shadow-sm">
            <div className="flex items-center gap-3 mb-1">
              <span className="font-montserrat font-bold text-xl text-carbon">enplan.</span>
              <span className="text-[11px] font-medium border border-lima/40 bg-lima/10 text-lima-700 px-2.5 py-0.5 rounded-full">
                Recomendado
              </span>
            </div>
            <p className="text-sm text-carbon/40 mb-7">
              Todo lo que tu negocio necesita para medir clientes reales.
            </p>

            <div className="space-y-4">
              {enplanPoints.map((point) => (
                <div key={point} className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded bg-lima/20 flex items-center justify-center shrink-0 mt-0.5">
                    <IconCheck size={13} className="text-lima-700" />
                  </div>
                  <span className="text-sm text-carbon/80">{point}</span>
                </div>
              ))}
            </div>

            <a
              href={`${process.env.NEXT_PUBLIC_BUSINESS_URL || 'https://negocios.enplan.app'}/registro`}
              className="mt-8 block w-full text-center font-semibold py-3 rounded-full text-sm bg-carbon text-white hover:bg-carbon-700 transition-colors"
            >
              Comenzar gratis →
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
