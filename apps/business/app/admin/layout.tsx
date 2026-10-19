'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'
import { AuthProvider, useAuth } from '../../lib/auth'

const NAV = [
  { href: '/admin', label: 'Resumen' },
  { href: '/admin/usuarios', label: 'Usuarios' },
  { href: '/admin/negocios', label: 'Negocios' },
  { href: '/admin/promos', label: 'Promos' },
  { href: '/admin/canjes', label: 'Canjes' },
  { href: '/admin/integraciones', label: 'Integraciones' },
]

function AdminGuard({ children }: { children: React.ReactNode }) {
  const { session, loading, signOut } = useAuth()
  const router = useRouter()
  const [checking, setChecking] = useState(true)
  const [isAdmin, setIsAdmin] = useState(false)

  useEffect(() => {
    if (loading) return
    if (!session) {
      router.replace('/login')
      return
    }
    fetch('/api/admin/check', {
      headers: { Authorization: `Bearer ${session.access_token}` },
    })
      .then((r) => r.json())
      .then((data) => setIsAdmin(!!data.isAdmin))
      .finally(() => setChecking(false))
  }, [loading, session, router])

  if (loading || checking) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-carbon border-t-transparent" />
      </div>
    )
  }

  if (!session) return null

  if (!isAdmin) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 px-6 text-center">
        <p className="text-sm text-carbon/50">
          No autorizado para <span className="font-medium text-carbon">{session.user.email}</span>.
        </p>
        <button
          onClick={async () => {
            await signOut()
            router.replace('/login')
          }}
          className="text-sm font-semibold text-carbon underline-offset-2 hover:underline"
        >
          Cerrar sesión e iniciar con otra cuenta
        </button>
      </div>
    )
  }

  return <>{children}</>
}

function AdminNav() {
  const pathname = usePathname()
  return (
    <nav className="flex gap-1 border-b border-arena-dark px-5 pt-5">
      {NAV.map((item) => {
        const active = pathname === item.href
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`rounded-t-lg px-4 py-2.5 text-sm font-medium transition-colors ${
              active ? 'bg-arena text-carbon font-semibold' : 'text-carbon/50 hover:text-carbon'
            }`}
          >
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <AdminGuard>
        <div className="min-h-screen bg-arena">
          <AdminNav />
          <main className="mx-auto max-w-5xl px-5 py-6">{children}</main>
        </div>
      </AdminGuard>
    </AuthProvider>
  )
}
