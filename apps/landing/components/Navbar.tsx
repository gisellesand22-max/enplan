'use client'

import { useState } from 'react'
import Link from 'next/link'
import { IconMenu2, IconX, IconChevronDown } from '@tabler/icons-react'
import { Logo } from './Logo'

function LoginMenu() {
  const [open, setOpen] = useState(false)

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-carbon border-2 border-[#e3bcee] bg-[#e3bcee]/20 rounded-full px-5 py-2 hover:bg-[#e3bcee]/35 transition-colors"
      >
        Iniciar sesión
        <IconChevronDown size={14} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <>
          <button
            aria-label="Cerrar menú de inicio de sesión"
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-10 cursor-default"
          />
          <div className="absolute right-0 top-full mt-2 z-20 w-52 rounded-2xl border border-arena-dark/20 bg-white py-2 shadow-xl">
            <a
              href="https://app.enplan.app/login"
              className="block px-4 py-2.5 text-sm font-medium text-carbon hover:bg-arena"
            >
              Soy cliente
            </a>
            <a
              href="https://negocios.enplan.app/login"
              className="block px-4 py-2.5 text-sm font-medium text-carbon hover:bg-arena"
            >
              Soy negocio
            </a>
          </div>
        </>
      )}
    </div>
  )
}

export function Navbar() {
  const [open, setOpen] = useState(false)

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-arena/80 backdrop-blur-md border-b border-arena-dark/30 px-6 md:px-8 lg:px-12">
      <div className="container-landing mx-auto flex items-center justify-between h-16">
        <Link href="/">
          <Logo size="md" />
        </Link>

        <div className="hidden md:flex items-center gap-8">
          <Link href="/" className="text-sm font-medium text-carbon/70 hover:text-carbon transition-colors">
            Inicio
          </Link>
          <Link href="/become-a-partner" className="text-sm font-medium text-carbon/70 hover:text-carbon transition-colors">
            Publica tu negocio
          </Link>
          <LoginMenu />
        </div>

        <button
          onClick={() => setOpen(!open)}
          className="md:hidden p-2"
          aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={open}
        >
          {open ? <IconX size={24} /> : <IconMenu2 size={24} />}
        </button>
      </div>

      {open && (
        <div className="md:hidden bg-arena border-t border-arena-dark/30 px-6 py-4 space-y-3">
          <Link href="/" onClick={() => setOpen(false)} className="block text-sm font-medium text-carbon/70">
            Inicio
          </Link>
          <Link href="/become-a-partner" onClick={() => setOpen(false)} className="block text-sm font-medium text-carbon/70">
            Publica tu negocio
          </Link>
          <div className="pt-2 border-t border-arena-dark/30 space-y-3">
            <span className="block text-xs font-bold uppercase tracking-wider text-carbon/40">
              Iniciar sesión
            </span>
            <a href="https://app.enplan.app/login" className="block text-sm font-semibold text-carbon">
              Soy cliente
            </a>
            <a href="https://negocios.enplan.app/login" className="block text-sm font-semibold text-carbon">
              Soy negocio
            </a>
          </div>
        </div>
      )}
    </nav>
  )
}
