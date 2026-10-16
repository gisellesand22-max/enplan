'use client'

import { useEffect, useState } from 'react'
import { Button } from '@enplan/ui'
import { useAuth } from '../../../lib/auth'

export default function AdminIntegracionesPage() {
  const { session } = useAuth()
  const [url, setUrl] = useState('')
  const [updatedAt, setUpdatedAt] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [syncing, setSyncing] = useState(false)
  const [syncResult, setSyncResult] = useState<string | null>(null)

  useEffect(() => {
    if (!session?.access_token) return
    fetch('/api/admin/settings', {
      headers: { Authorization: `Bearer ${session.access_token}` },
    })
      .then((r) => r.json())
      .then((data) => {
        setUrl(data.crmWebhookUrl ?? '')
        setUpdatedAt(data.updatedAt ?? null)
      })
      .finally(() => setLoading(false))
  }, [session?.access_token])

  const save = async () => {
    if (!session?.access_token) return
    setSaving(true)
    setSaved(false)
    try {
      await fetch('/api/admin/settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ crmWebhookUrl: url }),
      })
      setSaved(true)
    } finally {
      setSaving(false)
    }
  }

  const syncNow = async () => {
    if (!session?.access_token) return
    setSyncing(true)
    setSyncResult(null)
    try {
      const res = await fetch('/api/admin/sync-now', {
        method: 'POST',
        headers: { Authorization: `Bearer ${session.access_token}` },
      })
      const data = await res.json()
      setSyncResult(
        res.ok
          ? `Enviado: ${data.counts.users} usuarios, ${data.counts.negocios} negocios.`
          : data.error ?? 'Error al sincronizar.',
      )
    } catch {
      setSyncResult('Error al sincronizar.')
    } finally {
      setSyncing(false)
    }
  }

  if (loading) return <p className="text-sm text-carbon/50">Cargando...</p>

  return (
    <div className="flex max-w-lg flex-col gap-4">
      <h1 className="font-montserrat text-xl font-bold">Integraciones</h1>

      <div className="rounded-xl bg-arena p-4 text-sm text-carbon/70">
        <p className="font-semibold text-carbon">Cómo funciona esta URL:</p>
        <ul className="mt-2 list-disc space-y-1 pl-4">
          <li>
            <strong>Automático:</strong> cada vez que alguien nuevo se registra (negocio o
            consumidor, por Google o por correo), le mandamos sus datos solos a esta URL.
            Útil para disparar un mensaje de bienvenida en Make/N8N en cuanto entra alguien.
          </li>
          <li>
            <strong>Manual (botón de abajo):</strong> te manda de un jalón TODOS los negocios y
            usuarios que ya existen hoy — úsalo la primera vez que conectes Make/N8N, para traer
            lo que ya tienes y no solo lo nuevo de ahí en adelante.
          </li>
        </ul>
      </div>

      <label className="flex flex-col gap-1.5 text-sm font-medium">
        URL del webhook (Make / N8N / Kommo)
        <input
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://hook.us1.make.com/..."
          className="rounded-xl border border-arena-dark bg-white px-4 py-2.5 text-sm outline-none focus:border-carbon/40"
        />
      </label>

      {updatedAt && (
        <p className="text-xs text-carbon/40">
          Última actualización: {new Date(updatedAt).toLocaleString('es-MX')}
        </p>
      )}

      <div className="flex items-center gap-3">
        <Button onClick={save} loading={saving}>
          Guardar
        </Button>
        {saved && <span className="text-sm text-lima-700">Guardado.</span>}
      </div>

      <div className="mt-4 border-t border-arena-dark pt-4">
        <Button onClick={syncNow} loading={syncing} disabled={!url}>
          Sincronizar todo ahora
        </Button>
        {syncResult && <p className="mt-2 text-sm text-carbon/60">{syncResult}</p>}
      </div>
    </div>
  )
}
