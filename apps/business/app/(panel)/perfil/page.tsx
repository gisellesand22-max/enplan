'use client'

import { useRef, useState, useCallback, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  IconCamera,
  IconBuildingStore,
  IconCheck,
  IconLogout,
  IconPlus,
  IconTrash,
  IconX,
  IconClock,
} from '@tabler/icons-react'
import { Button, Input } from '@enplan/ui'
import { useStore } from '../../../lib/store'
import { useAuth } from '../../../lib/auth'
import { supabase } from '../../../lib/supabase'
import {
  CATEGORIES,
  DIAS,
  MAX_FOTOS,
  type Horario,
} from '../../../lib/demo'
import { ImageCropperModal } from './ImageCropperModal'

function compressImage(file: File, maxDim: number, quality = 0.75): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      URL.revokeObjectURL(url)
      const canvas = document.createElement('canvas')
      let { width, height } = img
      if (width > maxDim || height > maxDim) {
        if (width > height) {
          height = Math.round((height * maxDim) / width)
          width = maxDim
        } else {
          width = Math.round((width * maxDim) / height)
          height = maxDim
        }
      }
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')
      if (!ctx) return reject(new Error('Canvas not supported'))
      ctx.drawImage(img, 0, 0, width, height)
      resolve(canvas.toDataURL('image/jpeg', quality))
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Failed to load image'))
    }
    img.src = url
  })
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = reject
    reader.readAsDataURL(blob)
  })
}

function dataUrlToBlob(dataUrl: string): Blob {
  const [header, base64] = dataUrl.split(',')
  const mime = header?.match(/data:(.*?);/)?.[1] ?? 'image/jpeg'
  const bytes = atob(base64 ?? '')
  const arr = new Uint8Array(bytes.length)
  for (let i = 0; i < bytes.length; i++) arr[i] = bytes.charCodeAt(i)
  return new Blob([arr], { type: mime })
}

async function uploadToStorage(dataUrl: string, userId: string, prefix: string): Promise<string | null> {
  if (!supabase) return null
  const blob = dataUrlToBlob(dataUrl)
  const ext = blob.type === 'image/png' ? 'png' : 'jpg'
  const path = `${userId}/${prefix}-${Date.now()}.${ext}`
  const { error } = await supabase.storage
    .from('negocio-fotos')
    .upload(path, blob, { contentType: blob.type, upsert: true })
  if (error) return null
  const { data } = supabase.storage.from('negocio-fotos').getPublicUrl(path)
  return data.publicUrl
}

const DESC_MAX = 280

export default function PerfilPage() {
  const { ready, negocio, updateNegocio, addFoto, removeFoto } = useStore()
  const [saved, setSaved] = useState(false)
  const [showSavedPopup, setShowSavedPopup] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [cropTarget, setCropTarget] = useState<{ file: File; key: 'logoUrl' | 'coverUrl' } | null>(null)
  const [horarioModo, setHorarioModo] = useState<'simple' | 'avanzado'>('simple')
  const horarioModoInit = useRef(false)
  const logoRef = useRef<HTMLInputElement>(null)
  const coverRef = useRef<HTMLInputElement>(null)
  const fotosRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (ready && !horarioModoInit.current) {
      horarioModoInit.current = true
      setHorarioModo(esHorarioUniforme() ? 'simple' : 'avanzado')
    }
  }, [ready]) // eslint-disable-line react-hooks/exhaustive-deps

  function triggerSavedPopup() {
    setShowSavedPopup(true)
    setTimeout(() => setShowSavedPopup(false), 1800)
  }

  const { session, signOut } = useAuth()
  const router = useRouter()

  function startCrop(file: File, key: 'logoUrl' | 'coverUrl') {
    if (!ready) {
      setErrors((e) => ({ ...e, [key]: 'Tu negocio todavía se está cargando. Espera un momento e intenta de nuevo.' }))
      return
    }
    setCropTarget({ file, key })
  }

  async function handleCroppedImage(blob: Blob, key: 'logoUrl' | 'coverUrl') {
    setCropTarget(null)
    try {
      const dataUrl = await blobToDataUrl(blob)
      const uploaded = session?.user.id ? await uploadToStorage(dataUrl, session.user.id, key) : null
      updateNegocio({ [key]: uploaded ?? dataUrl })
      setErrors((e) => { const next = { ...e }; delete next[key]; return next })
      triggerSavedPopup()
    } catch (err) {
      console.error(`Failed to process ${key}`, err)
      setErrors((e) => ({ ...e, [key]: 'No se pudo subir la imagen. Intenta con otra foto.' }))
    }
  }

  async function handleGalleryImages(fileList: FileList) {
    if (!ready) {
      setErrors((e) => ({ ...e, fotos: 'Tu negocio todavía se está cargando. Espera un momento e intenta de nuevo.' }))
      return
    }
    const files = Array.from(fileList)
    const availableSlots = MAX_FOTOS - negocio.fotos.length
    if (availableSlots <= 0) {
      setErrors((e) => ({ ...e, fotos: `Máximo ${MAX_FOTOS} fotos. Borra alguna para agregar otra.` }))
      return
    }
    const toUpload = files.slice(0, availableSlots)
    setErrors((e) => {
      const next = { ...e }
      if (files.length > toUpload.length) {
        next.fotos = `Solo se agregaron ${toUpload.length} de ${files.length} — máximo ${MAX_FOTOS} fotos en total.`
      } else {
        delete next.fotos
      }
      return next
    })

    let uploadedCount = 0
    for (const file of toUpload) {
      try {
        const compressed = await compressImage(file, 800)
        const uploaded = session?.user.id ? await uploadToStorage(compressed, session.user.id, 'foto') : null
        addFoto(uploaded ?? compressed)
        uploadedCount += 1
      } catch (err) {
        console.error('Failed to process gallery photo', err)
        setErrors((e) => ({ ...e, fotos: 'No se pudo subir una de las fotos. Intenta de nuevo.' }))
      }
    }
    if (uploadedCount > 0) triggerSavedPopup()
  }

  function validate(): boolean {
    const errs: Record<string, string> = {}

    if (negocio.telefono && !/^[\d\s+\-()]+$/.test(negocio.telefono)) {
      errs.telefono = 'Solo números, espacios, +, - y paréntesis'
    }
    if (
      negocio.website &&
      !/^https?:\/\/.+/.test(negocio.website)
    ) {
      errs.website = 'Debe empezar con http:// o https://'
    }
    if (
      negocio.instagram &&
      !/^@?[\w.]{1,30}$/.test(negocio.instagram)
    ) {
      errs.instagram = 'Formato inválido (ej. @tunegocio)'
    }
    if (
      negocio.tiktok &&
      !/^@?[\w.]{1,30}$/.test(negocio.tiktok)
    ) {
      errs.tiktok = 'Formato inválido (ej. @tunegocio)'
    }
    if (negocio.descripcion.length > DESC_MAX) {
      errs.descripcion = `Máximo ${DESC_MAX} caracteres`
    }

    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault()
    if (!validate()) return
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
    triggerSavedPopup()
  }

  function updateHorario(dia: string, patch: Partial<Horario>) {
    const current = negocio.horarios[dia] ?? { abre: '09:00', cierra: '18:00', cerrado: false }
    const updated = {
      ...negocio.horarios,
      [dia]: { ...current, ...patch },
    }
    updateNegocio({ horarios: updated as Record<string, Horario> })
  }

  function horarioAbierto(dia: string): boolean {
    const h = negocio.horarios[dia]
    return h ? !h.cerrado : true
  }

  function horarioCompartido(): { abre: string; cierra: string } {
    const abierto = DIAS.map((d) => negocio.horarios[d.key]).find((h) => h && !h.cerrado)
    return { abre: abierto?.abre ?? '09:00', cierra: abierto?.cierra ?? '18:00' }
  }

  function esHorarioUniforme(): boolean {
    const abiertos = DIAS.map((d) => negocio.horarios[d.key]).filter(
      (h): h is Horario => !!h && !h.cerrado
    )
    if (abiertos.length <= 1) return true
    const first = abiertos[0]!
    return abiertos.every((h) => h.abre === first.abre && h.cierra === first.cierra)
  }

  function updateHorarioSimple(patch: { abre?: string; cierra?: string }) {
    const { abre, cierra } = horarioCompartido()
    const nuevaAbre = patch.abre ?? abre
    const nuevaCierra = patch.cierra ?? cierra
    const updated: Record<string, Horario> = {}
    for (const dia of DIAS) {
      updated[dia.key] = { abre: nuevaAbre, cierra: nuevaCierra, cerrado: !horarioAbierto(dia.key) }
    }
    updateNegocio({ horarios: updated })
  }

  function toggleDiaAbierto(diaKey: string) {
    const { abre, cierra } = horarioCompartido()
    const updated: Record<string, Horario> = {}
    for (const dia of DIAS) {
      const abierto = dia.key === diaKey ? !horarioAbierto(diaKey) : horarioAbierto(dia.key)
      updated[dia.key] = { abre, cierra, cerrado: !abierto }
    }
    updateNegocio({ horarios: updated })
  }

  return (
    <div className="flex flex-col gap-8">
      {cropTarget && (
        <ImageCropperModal
          file={cropTarget.file}
          aspect={cropTarget.key === 'logoUrl' ? 1 : 16 / 9}
          outputSize={cropTarget.key === 'logoUrl' ? 500 : 1200}
          format={cropTarget.key === 'logoUrl' ? 'image/png' : 'image/jpeg'}
          onCancel={() => setCropTarget(null)}
          onConfirm={(blob) => handleCroppedImage(blob, cropTarget.key)}
        />
      )}
      {showSavedPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-carbon/30 backdrop-blur-sm">
          <div className="flex flex-col items-center gap-3 rounded-3xl bg-white px-12 py-10 shadow-2xl">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-lima">
              <IconCheck size={32} className="text-carbon" />
            </div>
            <p className="font-montserrat text-xl font-bold text-carbon">¡Guardado!</p>
          </div>
        </div>
      )}

      <h1 className="font-montserrat text-2xl font-bold">Mi negocio</h1>

      {/* Cover + logo */}
      <div>
        <div className="relative">
          <button
            type="button"
            onClick={() => coverRef.current?.click()}
            className="relative flex h-48 w-full items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-arena-dark bg-white transition-colors hover:border-carbon/30"
          >
            {negocio.coverUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={negocio.coverUrl}
                alt=""
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="flex flex-col items-center gap-1.5 text-carbon/30">
                <IconCamera size={28} />
                <span className="text-xs font-medium">
                  Agregar foto de portada
                </span>
              </span>
            )}
          </button>
          {negocio.coverUrl && (
            <button
              type="button"
              onClick={() => updateNegocio({ coverUrl: null })}
              className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-carbon/70 text-white transition-colors hover:bg-carbon"
            >
              <IconTrash size={14} />
            </button>
          )}
        </div>
        <input
          ref={coverRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          hidden
          onChange={(e) => {
            if (e.target.files?.[0]) startCrop(e.target.files[0], 'coverUrl')
            e.target.value = ''
          }}
        />

        <div className="relative z-10 -mt-10 ml-5 flex items-end gap-3">
          <div className="relative">
            <button
              type="button"
              onClick={() => logoRef.current?.click()}
              className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-arena-dark bg-arena shadow-card transition-colors hover:border-carbon/30"
            >
              {negocio.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={negocio.logoUrl}
                  alt=""
                  className="h-full w-full object-cover"
                />
              ) : (
                <IconBuildingStore size={24} className="text-carbon/30" />
              )}
            </button>
            <button
              type="button"
              onClick={() =>
                negocio.logoUrl
                  ? updateNegocio({ logoUrl: null })
                  : logoRef.current?.click()
              }
              className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-lima text-carbon"
            >
              {negocio.logoUrl ? <IconX size={12} /> : <IconCamera size={12} />}
            </button>
          </div>
          <input
            ref={logoRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            hidden
            onChange={(e) => {
              if (e.target.files?.[0]) startCrop(e.target.files[0], 'logoUrl')
              e.target.value = ''
            }}
          />
        </div>
        {(errors.coverUrl || errors.logoUrl) && (
          <p className="mt-2 text-sm text-red-500">{errors.coverUrl || errors.logoUrl}</p>
        )}
      </div>

      {/* Foto principal */}
      <div>
        <h2 className="mb-1 text-xs font-medium uppercase tracking-wider text-carbon/35">
          Foto principal en el directorio
        </h2>
        <p className="mb-3 text-sm text-carbon/45">
          Esta es la foto que ven los usuarios cuando exploran negocios en enplan.
        </p>
        <div className="inline-flex rounded-full bg-arena p-1">
          <button
            type="button"
            disabled={!negocio.coverUrl}
            onClick={() => updateNegocio({ fotoPrincipal: 'cover' })}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
              negocio.fotoPrincipal === 'cover'
                ? 'bg-lima text-carbon'
                : 'text-carbon/50 hover:text-carbon'
            } ${!negocio.coverUrl ? 'cursor-not-allowed opacity-40 hover:text-carbon/50' : ''}`}
          >
            Foto de portada
          </button>
          <button
            type="button"
            disabled={!negocio.logoUrl}
            onClick={() => updateNegocio({ fotoPrincipal: 'logo' })}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
              negocio.fotoPrincipal === 'logo'
                ? 'bg-lima text-carbon'
                : 'text-carbon/50 hover:text-carbon'
            } ${!negocio.logoUrl ? 'cursor-not-allowed opacity-40 hover:text-carbon/50' : ''}`}
          >
            Logo
          </button>
        </div>
      </div>

      {/* Photo gallery */}
      <div>
        <h2 className="mb-1 text-xs font-medium uppercase tracking-wider text-carbon/35">
          Galería de fotos
        </h2>
        <p className="mb-3 text-sm text-carbon/45">
          Hasta {MAX_FOTOS} fotos de tu negocio. Estas se muestran en tu perfil
          dentro de la app.
        </p>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
          {Array.from({ length: MAX_FOTOS }).map((_, i) => {
            const foto = negocio.fotos?.[i]
            if (foto) {
              return (
                <div key={i} className="group relative aspect-square">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={foto}
                    alt={`Foto ${i + 1}`}
                    className="h-full w-full rounded-xl object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => removeFoto(i)}
                    className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-carbon/70 text-white opacity-0 transition-opacity group-hover:opacity-100"
                  >
                    <IconX size={12} />
                  </button>
                </div>
              )
            }
            return (
              <button
                key={i}
                type="button"
                onClick={() => fotosRef.current?.click()}
                className="flex aspect-square items-center justify-center rounded-xl border-2 border-dashed border-arena-dark text-carbon/25 transition-colors hover:border-carbon/30 hover:text-carbon/40"
              >
                <IconPlus size={24} />
              </button>
            )
          })}
        </div>
        <input
          ref={fotosRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          hidden
          onChange={(e) => {
            if (e.target.files?.length) handleGalleryImages(e.target.files)
            e.target.value = ''
          }}
        />
        {errors.fotos && <p className="mt-2 text-sm text-red-500">{errors.fotos}</p>}
      </div>

      {/* Business data */}
      <form
        onSubmit={handleSave}
        className="flex flex-col gap-4 rounded-2xl bg-white p-6 shadow-card"
      >
        <h2 className="text-xs font-medium uppercase tracking-wider text-carbon/35">
          Datos del negocio
        </h2>

        <Input
          label="Nombre del negocio"
          value={negocio.nombre}
          onChange={(e) => updateNegocio({ nombre: e.target.value })}
        />

        <div className="w-full">
          <label className="mb-1.5 block text-sm font-medium text-carbon">
            Categoría
          </label>
          <select
            value={negocio.categoria}
            onChange={(e) => updateNegocio({ categoria: e.target.value })}
            className="w-full rounded-card border border-arena-dark bg-arena px-4 py-2.5 text-base text-carbon outline-none focus:border-carbon focus:ring-1 focus:ring-carbon"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="w-full">
          <div className="mb-1.5 flex items-center justify-between">
            <label className="block text-sm font-medium text-carbon">
              Descripción
            </label>
            <span
              className={`text-xs tabular-nums ${
                negocio.descripcion.length > DESC_MAX
                  ? 'font-medium text-red-500'
                  : 'text-carbon/30'
              }`}
            >
              {negocio.descripcion.length}/{DESC_MAX}
            </span>
          </div>
          <textarea
            value={negocio.descripcion}
            onChange={(e) => updateNegocio({ descripcion: e.target.value })}
            maxLength={DESC_MAX + 20}
            rows={3}
            className={`w-full rounded-card border bg-arena px-4 py-2.5 text-base text-carbon outline-none placeholder:text-carbon/40 focus:border-carbon focus:ring-1 focus:ring-carbon ${
              errors.descripcion
                ? 'border-red-500 focus:border-red-500 focus:ring-red-500'
                : 'border-arena-dark'
            }`}
          />
          {errors.descripcion && (
            <p className="mt-1 text-sm text-red-500">{errors.descripcion}</p>
          )}
        </div>

        <Input
          label="Dirección"
          value={negocio.direccion}
          onChange={(e) => updateNegocio({ direccion: e.target.value })}
        />
        <div>
          <Input
            label="Teléfono / WhatsApp"
            value={negocio.telefono}
            onChange={(e) => updateNegocio({ telefono: e.target.value })}
            error={errors.telefono}
          />
        </div>
        <div>
          <Input
            label="Sitio web"
            placeholder="https://…"
            value={negocio.website}
            onChange={(e) => updateNegocio({ website: e.target.value })}
            error={errors.website}
          />
        </div>
        <div>
          <Input
            label="Instagram"
            placeholder="@tunegocio"
            value={negocio.instagram}
            onChange={(e) => updateNegocio({ instagram: e.target.value })}
            error={errors.instagram}
          />
        </div>
        <div>
          <Input
            label="TikTok"
            placeholder="@tunegocio"
            value={negocio.tiktok}
            onChange={(e) => updateNegocio({ tiktok: e.target.value })}
            error={errors.tiktok}
          />
        </div>

        <Button type="submit" fullWidth>
          {saved ? (
            <>
              <IconCheck size={18} /> Guardado
            </>
          ) : (
            'Guardar cambios'
          )}
        </Button>
      </form>

      {/* Hours of operation */}
      <div className="rounded-2xl bg-white p-6 shadow-card">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <IconClock size={18} className="text-carbon/40" />
            <h2 className="text-xs font-medium uppercase tracking-wider text-carbon/35">
              Horario de atención
            </h2>
          </div>
          <button
            type="button"
            onClick={() =>
              setHorarioModo((m) => (m === 'simple' ? 'avanzado' : 'simple'))
            }
            className="text-xs font-medium text-carbon/40 underline hover:text-carbon/70"
          >
            {horarioModo === 'simple'
              ? 'Personalizar cada día'
              : 'Usar mismo horario todos los días'}
          </button>
        </div>

        {horarioModo === 'simple' ? (
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <input
                type="time"
                value={horarioCompartido().abre}
                onChange={(e) => updateHorarioSimple({ abre: e.target.value })}
                className="rounded-md border border-arena-dark bg-arena px-2 py-1 text-sm text-carbon outline-none focus:border-carbon"
              />
              <span className="text-xs text-carbon/30">a</span>
              <input
                type="time"
                value={horarioCompartido().cierra}
                onChange={(e) => updateHorarioSimple({ cierra: e.target.value })}
                className="rounded-md border border-arena-dark bg-arena px-2 py-1 text-sm text-carbon outline-none focus:border-carbon"
              />
              <span className="text-xs text-carbon/40">en los días seleccionados</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {DIAS.map((dia) => {
                const abierto = horarioAbierto(dia.key)
                return (
                  <button
                    key={dia.key}
                    type="button"
                    onClick={() => toggleDiaAbierto(dia.key)}
                    className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                      abierto
                        ? 'bg-lima text-carbon'
                        : 'bg-arena text-carbon/35 line-through'
                    }`}
                  >
                    {dia.short}
                  </button>
                )
              })}
            </div>
            <p className="text-xs text-carbon/35">
              Toca un día para marcarlo como cerrado (ej. domingo).
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {DIAS.map((dia) => {
              const h = negocio.horarios[dia.key] ?? {
                abre: '09:00',
                cierra: '18:00',
                cerrado: false,
              }
              return (
                <div
                  key={dia.key}
                  className="flex items-center gap-3 rounded-lg px-3 py-2 transition-colors hover:bg-arena/50"
                >
                  <span className="w-12 text-sm font-medium text-carbon/60">
                    {dia.short}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      updateHorario(dia.key, { cerrado: !h.cerrado })
                    }
                    className={`flex h-6 w-10 shrink-0 items-center rounded-full px-0.5 transition-colors ${
                      h.cerrado ? 'bg-arena-dark' : 'bg-lima'
                    }`}
                  >
                    <span
                      className={`h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                        h.cerrado ? '' : 'translate-x-4'
                      }`}
                    />
                  </button>
                  {h.cerrado ? (
                    <span className="text-sm text-carbon/30">Cerrado</span>
                  ) : (
                    <div className="flex items-center gap-2">
                      <input
                        type="time"
                        value={h.abre}
                        onChange={(e) =>
                          updateHorario(dia.key, { abre: e.target.value })
                        }
                        className="rounded-md border border-arena-dark bg-arena px-2 py-1 text-sm text-carbon outline-none focus:border-carbon"
                      />
                      <span className="text-xs text-carbon/30">a</span>
                      <input
                        type="time"
                        value={h.cierra}
                        onChange={(e) =>
                          updateHorario(dia.key, { cierra: e.target.value })
                        }
                        className="rounded-md border border-arena-dark bg-arena px-2 py-1 text-sm text-carbon outline-none focus:border-carbon"
                      />
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Profile preview */}
      <div>
        <h2 className="mb-3 text-xs font-medium uppercase tracking-wider text-carbon/35">
          Así se ve tu perfil en la app
        </h2>
        <div className="overflow-hidden rounded-2xl bg-white shadow-card">
          {/* Preview cover */}
          <div className="relative h-32 bg-gradient-to-br from-carbon/10 to-arena-dark/40">
            {negocio.coverUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={negocio.coverUrl}
                alt=""
                className="h-full w-full object-cover"
              />
            )}
            <div className="absolute -bottom-6 left-4">
              <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-xl border-2 border-white bg-arena shadow-card">
                {negocio.logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={negocio.logoUrl}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <IconBuildingStore size={20} className="text-carbon/30" />
                )}
              </div>
            </div>
          </div>
          <div className="px-5 pb-5 pt-9">
            <div className="flex items-center gap-2">
              <h3 className="font-montserrat text-lg font-bold">
                {negocio.nombre || 'Nombre del negocio'}
              </h3>
              <span className="rounded-full bg-lima/15 px-2 py-0.5 text-[10px] font-bold text-lima-700">
                {negocio.categoria}
              </span>
            </div>
            {negocio.descripcion && (
              <p className="mt-1.5 text-sm leading-relaxed text-carbon/55">
                {negocio.descripcion}
              </p>
            )}

            {/* Preview gallery */}
            {(negocio.fotos?.length ?? 0) > 0 && (
              <div className="mt-3 flex gap-1.5 overflow-x-auto no-scrollbar">
                {negocio.fotos.map((foto, i) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={i}
                    src={foto}
                    alt={`Foto ${i + 1}`}
                    className="h-16 w-16 shrink-0 rounded-lg object-cover"
                  />
                ))}
              </div>
            )}

            {/* Preview hours */}
            {negocio.horarios && (
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
                {DIAS.map((dia) => {
                  const h = negocio.horarios[dia.key]
                  if (!h) return null
                  if (!h.cerrado && (!h.abre || !h.cierra)) return null
                  return (
                    <span key={dia.key} className="text-xs text-carbon/35">
                      <span className="font-medium text-carbon/50">
                        {dia.short}
                      </span>{' '}
                      {h.cerrado ? 'Cerrado' : `${h.abre}–${h.cierra}`}
                    </span>
                  )
                })}
              </div>
            )}

            {(negocio.instagram || negocio.tiktok) && (
              <p className="mt-2 text-xs text-carbon/35">
                {[negocio.instagram, negocio.tiktok].filter(Boolean).join(' · ')}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Sign out */}
      <div className="flex flex-col items-center gap-3 pb-4">
        <button
          type="button"
          onClick={async () => {
            await signOut()
            router.replace('/login')
          }}
          className="flex items-center gap-2 text-sm font-medium text-carbon/50 hover:text-carbon transition-colors"
        >
          <IconLogout size={16} /> Cerrar sesión
        </button>
        <p className="text-xs text-carbon/35">
          <a href="https://app.enplan.app/terminos" className="hover:text-carbon/60 hover:underline">
            Términos
          </a>
          {' · '}
          <a href="https://app.enplan.app/privacidad" className="hover:text-carbon/60 hover:underline">
            Privacidad
          </a>
        </p>
      </div>
    </div>
  )
}
