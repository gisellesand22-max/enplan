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

  if (loading) return <p className="text-sm text-carbon/50">Cargando...</p>

  return (
    <div className="flex max-w-lg flex-col gap-4">
      <h1 className="font-montserrat text-xl font-bold">Integraciones</h1>
      <p className="text-sm text-carbon/50">
        Pega aquí la URL de webhook de Make.com o Kommo. Cada vez que alguien se registre
        (negocio o consumidor, por Google o por correo) le reenviamos automáticamente sus datos
        a esta URL.
      </p>

      <label className="flex flex-col gap-1.5 text-sm font-medium">
        URL del webhook (Make / Kommo)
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
    </div>
  )
}
