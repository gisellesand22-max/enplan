'use client'

import { Suspense, useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button, Input } from '@enplan/ui'
import { Logo } from '../../components/Logo'
import { AuthProvider, useAuth } from '../../lib/auth'
import { CATEGORIES } from '../../lib/demo'

const DRAFT_KEY = 'enplan_registro_draft'

function RegistroForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const amigo = searchParams.get('amigo')
  const { session, loading: authLoading, signIn } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [nombre, setNombre] = useState('')
  const [categoria, setCategoria] = useState(CATEGORIES[0])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [draftRestored, setDraftRestored] = useState(false)

  useEffect(() => {
    if (!authLoading && session) router.replace('/elegir-plan')
  }, [authLoading, session, router])

  // Restaura lo que ya había escrito si cerró/recargó la página sin terminar
  // el registro. La contraseña nunca se guarda en localStorage por seguridad.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY)
      if (raw) {
        const draft = JSON.parse(raw)
        if (draft.nombre) setNombre(draft.nombre)
        if (draft.categoria) setCategoria(draft.categoria)
        if (draft.email) setEmail(draft.email)
      }
    } catch {
      // localStorage no disponible (ej. modo privado) — seguimos sin draft
    }
    setDraftRestored(true)
  }, [])

  useEffect(() => {
    if (!draftRestored) return
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ nombre, categoria, email }))
    } catch {
      // localStorage no disponible — no hay nada que guardar
    }
  }, [draftRestored, nombre, categoria, email])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    if (password.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres')
      return
    }
    if (password !== confirm) {
      setError('Las contraseñas no coinciden')
      return
    }

    setLoading(true)
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, negocio: nombre, categoria, amigo: amigo || undefined }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Error creando cuenta')
        setLoading(false)
        return
      }

      try {
        localStorage.removeItem(DRAFT_KEY)
      } catch {
        // localStorage no disponible — no hay nada que limpiar
      }

      window.gtag?.('event', 'sign_up', { method: 'email' })
      window.fbq?.('track', 'CompleteRegistration')

      const { error: loginErr } = await signIn(email, password)
      if (loginErr) {
        setError(loginErr)
        setLoading(false)
      }
    } catch {
      setError('Error de conexión')
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen px-6 py-10">
      <div className="mx-auto max-w-sm">
        <div className="mb-8 flex flex-col items-center text-center">
          <Logo size="lg" />
          <h1 className="mt-4 font-montserrat text-2xl font-extrabold">
            Crea tu cuenta
          </h1>
          <p className="mt-2 text-sm text-carbon/60">
            {amigo ? (
              <>Cuenta de cortesía — <span className="font-semibold text-carbon">gratis</span>, sin tarjeta.</>
            ) : (
              <>Primer mes <span className="font-semibold text-carbon">gratis</span>, sin permanencia. Cancela cuando quieras.</>
            )}
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-4 rounded-card bg-white p-6 shadow-card"
        >
          <Input
            label="Nombre del negocio"
            placeholder="Ej. Café La Estación"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            required
          />
          <div className="w-full">
            <label className="mb-1.5 block text-sm font-medium text-carbon">
              Categoría
            </label>
            <select
              value={categoria}
              onChange={(e) => setCategoria(e.target.value)}
              className="w-full rounded-card border border-arena-dark bg-arena px-4 py-2.5 text-base text-carbon outline-none focus:border-carbon focus:ring-1 focus:ring-carbon"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <Input
            label="Correo"
            type="email"
            placeholder="tucorreo@negocio.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Input
            label="Contraseña"
            type="password"
            placeholder="Mínimo 8 caracteres"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <Input
            label="Confirmar contraseña"
            type="password"
            placeholder="Repite tu contraseña"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            required
          />

          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
              {error}
            </p>
          )}

          <p className="text-center text-xs text-carbon/45">
            Al crear tu cuenta aceptas nuestros{' '}
            <a href="https://app.enplan.app/terminos" className="font-medium text-carbon/70 hover:underline">
              Términos
            </a>{' '}
            y nuestra{' '}
            <a href="https://app.enplan.app/privacidad" className="font-medium text-carbon/70 hover:underline">
              Política de privacidad
            </a>.
          </p>

          <Button type="submit" fullWidth loading={loading}>
            Crear cuenta
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-carbon/60">
          ¿Ya tienes cuenta?{' '}
          <Link href="/login" className="font-semibold text-carbon underline">
            Inicia sesión
          </Link>
        </p>
      </div>
    </main>
  )
}

export default function RegistroPage() {
  return (
    <AuthProvider>
      <Suspense fallback={null}>
        <RegistroForm />
      </Suspense>
    </AuthProvider>
  )
}
