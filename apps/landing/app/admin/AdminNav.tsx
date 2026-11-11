'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const NAV = [
  { href: '/admin', label: 'Resumen' },
  { href: '/admin/usuarios', label: 'Usuarios' },
  { href: '/admin/negocios', label: 'Negocios' },
  { href: '/admin/promos', label: 'Promos' },
  { href: '/admin/canjes', label: 'Canjes' },
  { href: '/admin/integraciones', label: 'Integraciones' },
]

export function AdminNav() {
  const pathname = usePathname()
  return (
    <nav className="flex gap-1 overflow-x-auto">
      {NAV.map((item) => {
        const active = pathname === item.href
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`whitespace-nowrap rounded-t-lg px-4 py-2.5 text-sm font-medium transition-colors ${
              active ? 'bg-white text-carbon font-semibold' : 'text-carbon/50 hover:text-carbon'
            }`}
          >
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}
