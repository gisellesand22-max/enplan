// Demo data + constants for the business panel (UI-first).
// When the Supabase backend is live, these are replaced by real queries
// from @enplan/shared (getDashboardNegocio, getPromociones…).

export type PlanNegocio = 'basico' | 'pro' | 'premium'

export interface Horario {
  abre: string
  cierra: string
  cerrado: boolean
}

export const DIAS: { key: string; label: string; short: string }[] = [
  { key: 'lunes', label: 'Lunes', short: 'Lun' },
  { key: 'martes', label: 'Martes', short: 'Mar' },
  { key: 'miercoles', label: 'Miércoles', short: 'Mié' },
  { key: 'jueves', label: 'Jueves', short: 'Jue' },
  { key: 'viernes', label: 'Viernes', short: 'Vie' },
  { key: 'sabado', label: 'Sábado', short: 'Sáb' },
  { key: 'domingo', label: 'Domingo', short: 'Dom' },
]

export const MAX_FOTOS = 6

export type TipoPromo = 'porcentaje' | '2x1' | 'beneficio_fijo' | 'clase' | 'servicio' | 'tarjeta_sellos' | 'otra'

export type EstadoVisita = 'usada' | 'activa' | 'expirada'

export interface Promo {
  id: string
  tipo: TipoPromo
  titulo: string
  descripcion: string
  condiciones: string
  activa: boolean
  /** Meaning depends on tipo: % for 'porcentaje', pesos (MXN) for the rest. */
  valor: number
  /** Reference price (MXN) — only used by 'porcentaje' to turn % into pesos. */
  precioRef?: number
  /** Only used by 'tarjeta_sellos' — visits needed before the reward unlocks. */
  sellosRequeridos?: number
  /** Only used by 'otra' — the negocio's own short label, shown as the promo badge. */
  valorPersonalizado?: string
}

/** Estimated pesos a customer saves per visit. Powers the app's "ahorras $X". */
// NOTA: este cálculo es solo VISUAL (vista previa en el panel). El ahorro
// real lo calcula el servidor en activar_promo() — el cliente nunca lo manda.
export function calcAhorro(p: { tipo: TipoPromo; valor: number; precioRef?: number }): number {
  if (!p.valor || !Number.isFinite(p.valor) || p.valor < 0) return 0
  if (p.tipo === 'porcentaje') {
    const ref = p.precioRef ?? 0
    if (!Number.isFinite(ref) || ref <= 0) return 0
    return Math.round((ref * Math.min(p.valor, 100)) / 100)
  }
  if (p.tipo === 'servicio') {
    // valor = precio final que paga el cliente; precioRef = precio normal
    const ref = p.precioRef ?? 0
    if (!Number.isFinite(ref) || ref <= 0) return 0
    return Math.max(Math.round(ref - p.valor), 0)
  }
  return Math.round(p.valor)
}

/** Tipo-aware label/help for the value field in the promo form. */
export function valorField(tipo: TipoPromo): {
  label: string
  help: string
  suffix: string
  needsPrecioRef: boolean
} {
  switch (tipo) {
    case 'porcentaje':
      return { label: '% de descuento', help: 'Ej. 20 para 20% de descuento', suffix: '%', needsPrecioRef: true }
    case '2x1':
      return { label: 'Precio del producto (MXN)', help: 'Lo que cuesta el producto que va gratis', suffix: '$', needsPrecioRef: false }
    case 'beneficio_fijo':
      return { label: 'Monto de descuento (MXN)', help: 'Cuántos pesos de descuento das', suffix: '$', needsPrecioRef: false }
    case 'clase':
      return { label: 'Valor de la clase (MXN)', help: 'Cuánto cuesta normalmente la clase', suffix: '$', needsPrecioRef: false }
    case 'servicio':
      return { label: 'Precio con descuento (MXN)', help: 'Lo que pagará el cliente. Arriba pon el precio normal.', suffix: '$', needsPrecioRef: true }
    case 'tarjeta_sellos':
      return { label: '', help: '', suffix: '', needsPrecioRef: false }
    case 'otra':
      return { label: '', help: '', suffix: '', needsPrecioRef: false }
  }
}

export interface Negocio {
  nombre: string
  categoria: string
  descripcion: string
  direccion: string
  telefono: string
  website: string
  instagram: string
  tiktok: string
  plan: PlanNegocio
  logoUrl: string | null
  coverUrl: string | null
  fotoPrincipal: 'logo' | 'cover'
  fotos: string[]
  horarios: Record<string, Horario>
}

export interface Visita {
  id: string
  userName: string
  promoTitulo: string
  estado: EstadoVisita
  hora: string
}

export const PLAN_LIMITS: Record<PlanNegocio, number> = {
  basico: 2,
  pro: Infinity,
  premium: Infinity,
}

export const PLANES: {
  id: PlanNegocio
  nombre: string
  precio: number
  descripcion: string
  popular?: boolean
  features: string[]
}[] = [
  {
    id: 'basico',
    nombre: 'Básico',
    precio: 99,
    descripcion: 'Para probar el concepto',
    features: ['2 promociones activas (1 cambio al mes)', 'Perfil en directorio', 'Panel de inicio'],
  },
  {
    id: 'pro',
    nombre: 'Pro',
    precio: 499,
    descripcion: 'El más elegido',
    popular: true,
    features: [
      'Promociones y cambios ilimitados',
      'Estadísticas de tendencias y crecimiento',
      'Posición destacada',
      'Perfil en directorio',
    ],
  },
  {
    id: 'premium',
    nombre: 'Premium',
    precio: 999,
    descripcion: 'Para dominar tu categoría',
    features: [
      'Promos ilimitadas con visibilidad máxima',
      'Conoce a tu clientela: edades, género',
      'Pauta de Meta Ads dedicada',
      'Posición #1 + asesor personal',
    ],
  },
]

export const PROMO_TYPES: { value: TipoPromo; label: string }[] = [
  { value: 'porcentaje', label: 'Porcentaje de descuento' },
  { value: '2x1', label: '2x1' },
  { value: 'beneficio_fijo', label: 'Beneficio fijo' },
  { value: 'clase', label: 'Clase gratis' },
  { value: 'servicio', label: 'Servicio gratis' },
  { value: 'tarjeta_sellos', label: 'Tarjeta de lealtad (sellos)' },
  { value: 'otra', label: 'Otra' },
]

export const PROMO_TYPE_LABEL: Record<TipoPromo, string> = {
  porcentaje: '% desc.',
  '2x1': '2x1',
  beneficio_fijo: 'Beneficio',
  clase: 'Clase gratis',
  servicio: 'Servicio gratis',
  tarjeta_sellos: 'Lealtad',
  otra: 'Otra',
}

export const CATEGORIES = [
  'Comida',
  'Belleza',
  'Fitness',
  'Ocio',
  'Tiendas',
  'Servicios',
]

// Initial demo state — a business on the Pro plan with 1 of its 2 promos used,
// so the "add promo" limit is reachable during the demo.
export const DEMO_NEGOCIO: Negocio = {
  nombre: 'Café La Estación',
  categoria: 'Comida',
  descripcion:
    'Cafetería de especialidad en el centro de Aguascalientes. Grano local, repostería casera y wifi para trabajar.',
  direccion: 'Av. Madero 210, Zona Centro, Aguascalientes',
  telefono: '449 123 4567',
  website: '',
  instagram: '@cafelaestacion',
  tiktok: '',
  plan: 'pro',
  logoUrl: null,
  coverUrl: null,
  fotoPrincipal: 'cover',
  fotos: [],
  horarios: {
    lunes: { abre: '08:00', cierra: '20:00', cerrado: false },
    martes: { abre: '08:00', cierra: '20:00', cerrado: false },
    miercoles: { abre: '08:00', cierra: '20:00', cerrado: false },
    jueves: { abre: '08:00', cierra: '20:00', cerrado: false },
    viernes: { abre: '08:00', cierra: '21:00', cerrado: false },
    sabado: { abre: '09:00', cierra: '21:00', cerrado: false },
    domingo: { abre: '10:00', cierra: '16:00', cerrado: false },
  },
}

export const DEMO_PROMOS: Promo[] = [
  {
    id: 'p1',
    tipo: '2x1',
    titulo: '2x1 en cualquier café',
    descripcion: 'Trae a un amigo y el segundo café va por nuestra cuenta.',
    condiciones: 'Válido de lunes a jueves. No acumulable con otras promociones.',
    activa: true,
    valor: 55,
  },
]

export const DEMO_DASHBOARD = {
  totalVisitasHoy: 7,
  totalVisitasSemana: 38,
  totalVisitasMes: 142,
  visitas: [
    { id: 'v1', userName: 'María G.', promoTitulo: '2x1 en cualquier café', estado: 'usada', hora: '10:24' },
    { id: 'v2', userName: 'Luis R.', promoTitulo: '2x1 en cualquier café', estado: 'usada', hora: '11:05' },
    { id: 'v3', userName: 'Ana P.', promoTitulo: '2x1 en cualquier café', estado: 'activa', hora: '12:30' },
    { id: 'v4', userName: 'Carlos M.', promoTitulo: '2x1 en cualquier café', estado: 'usada', hora: '13:12' },
    { id: 'v5', userName: 'Sofía T.', promoTitulo: '2x1 en cualquier café', estado: 'activa', hora: '14:48' },
  ] as Visita[],
}

