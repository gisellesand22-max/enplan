'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '../../lib/auth'

export type AdminUser = {
  id: string
  email: string
  nombre: string | null
  role: string
  plan_consumidor: string | null
  created_at: string
}

export type AdminNegocio = {
  id: string
  user_id: string
  nombre: string
  categoria: string
  plan: string
  activo: boolean
  created_at: string
}

export type AdminSuscripcion = {
  email: string
  plan: string
  estado: string
  precio_mensual: number
  periodo_fin: string | null
  created_at: string
}

export type AdminPromocion = {
  id: string
  negocio_id: string
  tipo: string
  titulo: string
  valor: string | null
  activa: boolean
  fecha_inicio: string | null
  fecha_fin: string | null
  created_at: string
}

export type AdminActivacion = {
  id: string
  user_id: string
  negocio_id: string
  promo_id: string
  codigo_validacion: string
  estado: string
  ahorro_calculado: number | null
  timestamp_activacion: string
  timestamp_uso: string | null
}

export type AdminGuardado = {
  user_id: string
  negocio_id: string
  created_at: string
}

export type AdminShareEvent = {
  id: string
  user_id: string | null
  negocio_id: string | null
  tipo: 'promo' | 'referido'
  created_at: string
}

export function useAdminData() {
  const { session } = useAuth()
  const [users, setUsers] = useState<AdminUser[]>([])
  const [negocios, setNegocios] = useState<AdminNegocio[]>([])
  const [suscripciones, setSuscripciones] = useState<AdminSuscripcion[]>([])
  const [promociones, setPromociones] = useState<AdminPromocion[]>([])
  const [activaciones, setActivaciones] = useState<AdminActivacion[]>([])
  const [guardados, setGuardados] = useState<AdminGuardado[]>([])
  const [shareEvents, setShareEvents] = useState<AdminShareEvent[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!session?.access_token) return
    fetch('/api/admin/data', {
      headers: { Authorization: `Bearer ${session.access_token}` },
    })
      .then((r) => r.json())
      .then((data) => {
        setUsers(data.users ?? [])
        setNegocios(data.negocios ?? [])
        setSuscripciones(data.suscripciones ?? [])
        setPromociones(data.promociones ?? [])
        setActivaciones(data.activaciones ?? [])
        setGuardados(data.guardados ?? [])
        setShareEvents(data.shareEvents ?? [])
      })
      .finally(() => setLoading(false))
  }, [session?.access_token])

  return { users, negocios, suscripciones, promociones, activaciones, guardados, shareEvents, loading }
}
