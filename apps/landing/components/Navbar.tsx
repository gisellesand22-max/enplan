'use client'

import { useState } from 'react'
import Link from 'next/link'
import { IconMenu2, IconX } from '@tabler/icons-react'
import { Logo } from './Logo'

function LoginMenu() {
  return (
    <a
      href="https://negocios.enplan.app/login"
      className="inline-flex items-center text-sm font-bold text-carbon bg-lima rounded-full px-5 py-2 hover:bg-lima-400 transition-colors"
    >
      Ya tengo cuenta
    </a>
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
          <div className="pt-2 border-t border-arena-dark/30">
            <a
              href="https://negocios.enplan.app/login"
              className="inline-flex items-center text-sm font-bold text-carbon bg-lima rounded-full px-5 py-2"
            >
              Ya tengo cuenta
            </a>
          </div>
        </div>
      )}
    </nav>
  )
}
