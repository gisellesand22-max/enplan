'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { IconMenu2, IconX, IconLock } from '@tabler/icons-react'
import { useStore } from '../lib/store'
import { mainItems, accountItems, planLabel } from './PanelNav'

const pageTitle: Record<string, { title: string; subtitle: string }> = {
  '/dashboard': { title: 'Dashboard', subtitle: 'Bienvenido de vuelta a tu panel' },
  '/promociones': { title: 'Promociones', subtitle: 'Gestiona tus ofertas activas' },
  '/lealtad': { title: 'Lealtad', subtitle: 'Tarjetas de sellos de tus clientes' },
  '/metricas': { title: 'Analíticas', subtitle: 'Métricas de tu negocio' },
  '/plan': { title: 'Tu plan', subtitle: 'Facturación y contraseña' },
  '/ayuda': { title: 'Ayuda & Soporte', subtitle: 'Guías, preguntas frecuentes y contacto' },
  '/perfil': { title: 'Configuración', subtitle: 'Información de tu negocio' },
  '/cambiar-plan': { title: 'Cambiar plan', subtitle: 'Administra tu suscripción' },
}

export function TopBar() {
  const pathname = usePathname()
  const { negocio, promos } = useStore()
  const [open, setOpen] = useState(false)

  const current = pageTitle[pathname] || { title: 'Panel', subtitle: '' }
  const locked = (href: string) => href === '/metricas' && negocio.plan === 'basico'
  const promosActivas = promos.filter((p) => p.activa).length

  return (
    <>
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-arena-dark bg-arena/90 px-6 py-4 backdrop-blur">
        <div>
          <h1 className="font-montserrat text-xl font-bold text-carbon">{current.title}</h1>
          <p className="text-sm text-carbon/40">{current.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Abrir menú"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-carbon/60 hover:bg-carbon/5 md:hidden"
        >
          <IconMenu2 size={22} />
        </button>
      </header>

      {open && (
        <div className="fixed inset-0 z-40 md:hidden">
          <button
            type="button"
            aria-label="Cerrar menú"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-carbon/40 backdrop-blur-sm"
          />
          <div className="absolute inset-y-0 right-0 flex w-72 max-w-[85%] flex-col overflow-y-auto bg-carbon pb-6">
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-lima">
                  <span className="font-montserrat text-sm font-extrabold text-carbon">e.</span>
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-white">{negocio.nombre}</p>
                  <p className="text-xs text-white/40">{planLabel[negocio.plan]}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Cerrar menú"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-white/50 hover:bg-white/5"
              >
                <IconX size={20} />
              </button>
            </div>

            <div className="flex flex-col gap-1 px-3 pt-4">
              {mainItems.map((it) => {
                const active = pathname === it.href || pathname.startsWith(it.href + '/')
                const showBadge = it.href === '/promociones' && promosActivas > 0
                return (
                  <Link
                    key={it.href}
                    href={it.href}
                    onClick={() => setOpen(false)}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                      active ? 'bg-white/10 text-white' : 'text-white/50 hover:bg-white/5 hover:text-white/80'
                    }`}
                  >
                    <span className="relative">
                      <it.icon size={20} stroke={active ? 2 : 1.6} />
                      {locked(it.href) && (
                        <span className="absolute -right-1.5 -top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-carbon text-white">
                          <IconLock size={9} />
                        </span>
                      )}
                    </span>
                    {it.label}
                    {showBadge && (
                      <span className="ml-auto flex h-5 min-w-[20px] items-center justify-center rounded-full bg-lima text-[11px] font-bold text-carbon">
                        {promosActivas}
                      </span>
                    )}
                    {locked(it.href) && <IconLock size={14} className="ml-auto text-white/30" />}
                  </Link>
                )
              })}
            </div>

            <div className="mt-4 px-3">
              <div className="mb-2 border-t border-white/10 pt-4">
                <span className="px-3 text-[10px] font-bold uppercase tracking-widest text-white/30">
                  Cuenta
                </span>
              </div>
              <div className="flex flex-col gap-1">
                {accountItems.map((it) => {
                  const active = pathname === it.href || pathname.startsWith(it.href + '/')
                  return (
                    <Link
                      key={it.href}
                      href={it.href}
                      onClick={() => setOpen(false)}
                      className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                        active ? 'bg-white/10 text-white' : 'text-white/50 hover:bg-white/5 hover:text-white/80'
                      }`}
                    >
                      <it.icon size={20} stroke={1.6} />
                      {it.label}
                    </Link>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
