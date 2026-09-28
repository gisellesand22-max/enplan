export interface Plan {
  key: string
  name: string
  price: string
  period: string
  popular?: boolean
  features: string[]
}

export const PLANS: Plan[] = [
  {
    key: 'basico',
    name: 'Básico',
    price: '$99',
    period: '/mes',
    features: [
      'Tu negocio visible en la app',
      '2 promociones activas, solo se pueden cambiar 1 vez al mes',
      'Tus primeros números: visitas y canjes',
      'Soporte por correo',
    ],
  },
  {
    key: 'pro',
    name: 'Pro',
    price: '$499',
    period: '/mes',
    popular: true,
    features: [
      'Promociones ilimitadas y cambios ilimitados',
      'Categoría de destacados: apareces antes que la competencia',
      'Estadísticas más personalizadas: tendencias y crecimiento',
      'Soporte inmediato',
    ],
  },
  {
    key: 'premium',
    name: 'Premium',
    price: '$999',
    period: '/mes',
    features: [
      'Promociones ilimitadas con visibilidad máxima',
      'Pauta de Meta Ads dedicada a tu negocio',
      'Posición #1 en tu categoría',
      'Conoce a tu clientela: edades, género',
      'Tu propio asesor de enplan, siempre disponible',
    ],
  },
]
