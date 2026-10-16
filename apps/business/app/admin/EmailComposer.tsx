'use client'

import { useState } from 'react'
import { Button } from '@enplan/ui'
import { useAuth } from '../../lib/auth'

export function EmailComposer({ to, onClose }: { to: string[]; onClose: () => void }) {
  const { session } = useAuth()
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')
  const [sending, setSending] = useState(false)
  const [result, setResult] = useState<string | null>(null)

  const send = async () => {
    if (!session?.access_token || !subject || !body) return
    setSending(true)
    setResult(null)
    try {
      const res = await fetch('/api/admin/send-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ to, subject, html: body.replace(/\n/g, '<br/>') }),
      })
      const data = await res.json()
      const fails = (data.results ?? []).filter((r: { ok: boolean }) => !r.ok)
      setResult(fails.length === 0 ? `Enviado a ${to.length} destinatario(s).` : `${fails.length} de ${to.length} fallaron.`)
    } catch {
      setResult('Error al enviar.')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-carbon/40 px-6">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <h3 className="font-montserrat text-lg font-bold">Enviar correo</h3>
        <p className="mt-1 text-sm text-carbon/50">{to.length} destinatario(s)</p>

        <input
          type="text"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Asunto"
          className="mt-4 w-full rounded-xl border border-arena-dark bg-arena px-4 py-2.5 text-sm outline-none focus:border-carbon/40"
        />
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Mensaje"
          rows={6}
          className="mt-3 w-full rounded-xl border border-arena-dark bg-arena px-4 py-2.5 text-sm outline-none focus:border-carbon/40"
        />

        {result && <p className="mt-3 text-sm text-carbon/70">{result}</p>}

        <div className="mt-5 flex items-center justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 text-sm text-carbon/50 hover:text-carbon">
            Cerrar
          </button>
          <Button onClick={send} loading={sending} disabled={!subject || !body}>
            Enviar
          </Button>
        </div>
      </div>
    </div>
  )
}
