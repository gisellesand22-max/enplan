import Link from 'next/link'
import { Navbar } from '../components/Navbar'
import { Footer } from '../components/Footer'
import {
  IconSearch,
  IconTicket,
  IconDeviceMobile,
  IconArrowRight,
  IconMapPin,
} from '@tabler/icons-react'
import { FloatingFoodHero } from '../components/ui/hero-section-7'

function MobilePhotoStrip({
  photos,
  className,
}: {
  photos: { src: string; alt: string; label: string }[]
  className?: string
}) {
  return (
    <div className={`lg:hidden flex gap-3 overflow-x-auto pb-1 ${className || ''}`}>
      {photos.map((photo) => (
        <div
          key={photo.src}
          className="relative shrink-0 w-32 aspect-[4/5] rounded-2xl overflow-hidden shadow-md ring-2 ring-white"
        >
          <img
            src={photo.src}
            alt={photo.alt}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
          />
          <span className="absolute bottom-2 left-2 rounded-full bg-[#e3bcee] px-2.5 py-1 text-[11px] font-bold text-carbon whitespace-nowrap shadow-sm">
            {photo.label}
          </span>
        </div>
      ))}
    </div>
  )
}

const steps = [
  {
    icon: IconSearch,
    title: 'Explora',
    description: 'Abre enplan. y descubre promociones exclusivas en negocios cerca de ti.',
    card: 'border-lima bg-lima/15',
    iconBg: 'bg-lima text-carbon',
    text: 'text-carbon',
    textMuted: 'text-carbon/50',
  },
  {
    icon: IconTicket,
    title: 'Activa tu beneficio',
    description: 'Selecciona la promo que quieras y actívala al instante.',
    card: 'border-[#e3bcee] bg-[#e3bcee]/15',
    iconBg: 'bg-[#e3bcee] text-carbon',
    text: 'text-carbon',
    textMuted: 'text-carbon/50',
  },
  {
    icon: IconDeviceMobile,
    title: 'Disfruta',
    description: 'Muestra tu beneficio activo en el negocio y disfrútalo al instante.',
    card: 'border-lima bg-lima',
    iconBg: 'bg-carbon/10 text-carbon',
    text: 'text-carbon',
    textMuted: 'text-carbon/50',
  },
]

const categoryWords = [
  'Restaurantes', 'Cafeterías', 'Taquerías', 'Pizzerías', 'Heladerías', 'Juguerías', 'Panaderías',
  'Makeup', 'Barberías', 'Nail studios', 'Spas', 'Cejas/pestañas', 'Estética',
  'Gimnasios', 'Yoga', 'Crossfit', 'Pilates', 'Box', 'Hyrox', 'Indoor cycling', 'Natación',
  'Bares', 'Antros', 'Cantinas', 'Cines', 'Boliche', 'Karaoke', 'Salones de eventos', 'Escape rooms', 'Eventos',
  'Ropa', 'Zapatos', 'Accesorios', 'Librerías', 'Regalos', 'Electrónica', 'Pet shops',
  'Talleres mecánicos', 'Lavado de autos', 'Veterinarias', 'Dentistas', 'Ópticas', 'Tintorería', 'Imprenta', 'Consultas',
]

const promoExamples = [
  { negocio: 'Café La Estación', promo: '2x1 en cualquier café', tipo: '2x1', categoria: 'Comida' },
  { negocio: 'Gym FitZone', promo: 'Primera clase gratis', tipo: 'Clase', categoria: 'Bienestar' },
  { negocio: 'Bar El Patio', promo: '20% en tu cuenta', tipo: 'Descuento', categoria: 'Ocio' },
]

export default function HomePage() {
  return (
    <>
      <Navbar />

      {/* Hero */}
      <FloatingFoodHero
        title="Directorio y promociones en negocios de Aguascalientes"
        description="Descuentos, 2x1 y experiencias exclusivas en restaurantes, cafés, gimnasios y más de Aguascalientes. Activa, muestra tu código y ahorra."
        images={[
          {
            src: '/assets/icons/categories/comida-v2.png',
            alt: 'Comida',
            className: 'w-28 sm:w-40 md:w-48 lg:w-52 top-20 sm:top-24 md:top-28 xl:top-1/3 xl:-translate-y-1/2 left-4 sm:left-10 md:left-20 animate-float',
          },
          {
            src: '/assets/icons/categories/fitness.png',
            alt: 'Fitness',
            className: 'w-28 sm:w-40 md:w-48 lg:w-52 top-20 sm:top-24 md:top-28 xl:top-1/3 xl:-translate-y-1/2 right-4 sm:right-6 md:right-2 xl:right-16 animate-float',
          },
          {
            src: '/assets/icons/categories/ocio.png',
            alt: 'Ocio',
            className: 'w-28 sm:w-40 md:w-48 lg:w-52 bottom-0 right-2 sm:right-6 md:bottom-0 md:right-8 lg:bottom-2 lg:right-20 animate-float',
          },
          {
            src: '/assets/icons/categories/servicios.png',
            alt: 'Servicios',
            className: 'w-28 sm:w-40 md:w-48 lg:w-52 bottom-2 left-2 sm:bottom-4 sm:left-6 md:bottom-6 md:left-16 animate-float',
          },
        ]}
        className="pt-24"
        badge={
          <div className="inline-flex items-center gap-2 border-2 border-carbon text-carbon font-medium text-sm px-4 py-2 rounded-full mb-8">
            <IconMapPin size={16} className="text-lima-700" />
            Aguascalientes
          </div>
        }
      >
        <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="https://app.enplan.app"
            className="bg-lima text-carbon font-bold px-8 py-4 rounded-full text-lg hover:bg-lima-400 transition-colors inline-flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-carbon focus-visible:ring-offset-2 focus-visible:ring-offset-arena"
          >
            Ver promociones
            <IconArrowRight size={20} />
          </Link>
          <Link
            href="/become-a-partner"
            className="border-2 border-[#e3bcee] bg-[#e3bcee]/20 text-carbon font-semibold px-8 py-4 rounded-full text-lg hover:bg-[#e3bcee]/35 transition-colors inline-flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-carbon focus-visible:ring-offset-2 focus-visible:ring-offset-arena"
          >
            Soy un negocio
          </Link>
        </div>
      </FloatingFoodHero>

      {/* Why enplan */}
      <section className="relative overflow-hidden bg-arena pt-20 pb-12 px-6 md:px-8 lg:px-12">
        <div className="container-landing mx-auto max-w-2xl relative">
          <div className="hidden lg:block absolute top-0 -left-36 xl:-left-48 w-40 xl:w-52 aspect-[4/5] rounded-3xl overflow-hidden shadow-xl ring-4 ring-white -rotate-6 animate-float">
            <img
              src="/assets/photos/restaurant.jpg"
              alt="Restaurante"
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
            />
            <span className="absolute z-10 bottom-4 left-4 rounded-full bg-[#e3bcee] px-3 py-1 text-xs font-bold text-carbon whitespace-nowrap shadow-sm">
              Restaurantes
            </span>
          </div>
          <div className="hidden lg:block absolute -bottom-8 -left-24 xl:-left-28 w-28 xl:w-32 aspect-square rounded-2xl overflow-hidden shadow-xl ring-4 ring-white rotate-6 animate-float">
            <img
              src="/assets/photos/drinks.jpg"
              alt="Bar de bebidas"
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
            />
            <span className="absolute z-10 bottom-3 left-3 rounded-full bg-[#e3bcee] px-2.5 py-1 text-[11px] font-bold text-carbon whitespace-nowrap shadow-sm">
              Bares
            </span>
          </div>
          <div className="hidden lg:block absolute top-0 -right-36 xl:-right-48 w-40 xl:w-52 aspect-[4/5] rounded-3xl overflow-hidden shadow-xl ring-4 ring-white rotate-6 animate-float">
            <img
              src="/assets/photos/salon.jpg"
              alt="Salón de belleza"
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
            />
            <span className="absolute z-10 bottom-4 left-4 rounded-full bg-[#e3bcee] px-3 py-1 text-xs font-bold text-carbon whitespace-nowrap shadow-sm">
              Belleza
            </span>
          </div>
          <div className="hidden lg:block absolute -bottom-8 -right-24 xl:-right-28 w-28 xl:w-32 aspect-square rounded-2xl overflow-hidden shadow-xl ring-4 ring-white -rotate-6 animate-float">
            <img
              src="/assets/photos/beauty.jpg"
              alt="Estética"
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
            />
            <span className="absolute z-10 bottom-3 left-3 rounded-full bg-[#e3bcee] px-2.5 py-1 text-[11px] font-bold text-carbon whitespace-nowrap shadow-sm">
              Uñas
            </span>
          </div>
          <MobilePhotoStrip
            className="mb-6"
            photos={[
              { src: '/assets/photos/restaurant.jpg', alt: 'Restaurante', label: 'Restaurantes' },
              { src: '/assets/photos/salon.jpg', alt: 'Salón de belleza', label: 'Belleza' },
              { src: '/assets/photos/drinks.jpg', alt: 'Bar de bebidas', label: 'Bares' },
              { src: '/assets/photos/beauty.jpg', alt: 'Estética', label: 'Uñas' },
            ]}
          />
          <div className="rounded-3xl border-2 border-lima px-6 py-10 md:px-12 md:py-14 text-center">
            <h2 className="font-montserrat font-bold text-3xl md:text-4xl text-carbon mb-6">
              ¿Por qué{' '}
              <span className="underline decoration-lima decoration-4 underline-offset-4">
                enplan
              </span>
              ?
            </h2>
            <p className="text-base md:text-lg text-carbon/60 leading-relaxed mb-5">
              Nos tomamos los lugares en serio porque ahí es donde se hacen los recuerdos. Donde vivimos de verdad.
            </p>
            <p className="text-base md:text-lg text-carbon/60 leading-relaxed mb-5">
              Entonces, ¿por qué decidimos a dónde ir por cómo lo calificaron 1,000 personas que no conocemos?
            </p>
            <p className="text-base md:text-lg text-carbon/60 leading-relaxed">
              Construimos la primera guía para la gente que de verdad le importa a dónde va y los beneficios.
            </p>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="como-funciona" className="relative overflow-hidden bg-arena pt-4 pb-8 px-6 md:px-8 lg:px-12">
        <div className="hidden lg:block absolute -top-4 left-2 xl:left-6 w-36 xl:w-44 aspect-[4/5] rounded-2xl overflow-hidden shadow-xl ring-4 ring-white -rotate-6 animate-float">
          <img
            src="/assets/photos/barber.jpg"
            alt="Barbería"
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
          />
          <span className="absolute z-10 bottom-4 left-4 rounded-full bg-[#e3bcee] px-3 py-1 text-xs font-bold text-carbon whitespace-nowrap shadow-sm">
            Barberías
          </span>
        </div>
        <div className="hidden lg:block absolute -top-4 right-2 xl:right-6 w-36 xl:w-44 aspect-[4/5] rounded-2xl overflow-hidden shadow-xl ring-4 ring-white rotate-6 animate-float">
          <img
            src="/assets/photos/fitness-studios.jpg"
            alt="Estudio de fitness"
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
          />
          <span className="absolute z-10 bottom-4 left-4 rounded-full bg-[#e3bcee] px-3 py-1 text-xs font-bold text-carbon whitespace-nowrap shadow-sm">
            Pilates
          </span>
        </div>
        <div className="container-landing mx-auto">
          <div className="text-center mb-8">
            <span className="text-sm font-semibold text-lima-700 uppercase tracking-wider">Así de fácil</span>
            <h2 className="font-montserrat font-bold text-2xl md:text-3xl mt-2">
              Cómo activar descuentos en negocios de Aguascalientes
            </h2>
          </div>
          <MobilePhotoStrip
            className="mb-8 justify-center"
            photos={[
              { src: '/assets/photos/barber.jpg', alt: 'Barbería', label: 'Barberías' },
              { src: '/assets/photos/fitness-studios.jpg', alt: 'Estudio de fitness', label: 'Pilates' },
            ]}
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 max-w-4xl mx-auto">
            {steps.map((step, i) => (
              <div
                key={step.title}
                className={`flex flex-col items-center text-center gap-3 rounded-2xl border-2 p-6 md:items-start md:text-left ${step.card}`}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${step.iconBg}`}>
                  <step.icon size={18} />
                </div>
                <div>
                  <div className={`text-xs font-bold uppercase tracking-wider mb-0.5 ${step.textMuted}`}>
                    Paso {i + 1}
                  </div>
                  <h3 className={`font-montserrat font-bold text-base mb-0.5 ${step.text}`}>{step.title}</h3>
                  <p className={`text-sm leading-relaxed ${step.textMuted}`}>{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative overflow-hidden bg-arena pt-2 pb-24 md:pt-4 md:pb-32">
        <div className="hidden lg:block absolute top-[100px] xl:top-[90px] left-2 xl:left-10 w-40 lg:w-48 xl:w-52 aspect-[4/5] rounded-3xl overflow-hidden shadow-xl ring-4 ring-white -rotate-6 animate-float">
          <img
            src="/assets/photos/cleaning-service.jpg"
            alt="Servicio de limpieza"
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
          />
          <span className="absolute z-10 bottom-4 left-4 rounded-full bg-[#e3bcee] px-3 py-1 text-xs font-bold text-carbon whitespace-nowrap shadow-sm">
            Lavado de autos
          </span>
        </div>
        <div className="hidden lg:block absolute top-[100px] xl:top-[90px] right-2 xl:right-10 w-40 lg:w-48 xl:w-52 aspect-[4/5] rounded-3xl overflow-hidden shadow-xl ring-4 ring-white rotate-6 animate-float">
          <img
            src="/assets/photos/mecanico.jpg"
            alt="Taller mecánico"
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
          />
          <span className="absolute z-10 bottom-4 left-4 rounded-full bg-[#e3bcee] px-3 py-1 text-xs font-bold text-carbon whitespace-nowrap shadow-sm">
            Talleres mecánicos
          </span>
        </div>

        <div className="container-landing mx-auto relative text-center">
          <MobilePhotoStrip
            className="mb-6 justify-center"
            photos={[
              { src: '/assets/photos/cleaning-service.jpg', alt: 'Servicio de limpieza', label: 'Lavado de autos' },
              { src: '/assets/photos/mecanico.jpg', alt: 'Taller mecánico', label: 'Talleres mecánicos' },
            ]}
          />
          <h2 className="font-montserrat font-bold text-3xl md:text-5xl lg:text-6xl text-carbon mb-5 leading-tight">
            Registra tu negocio: primer mes gratis
          </h2>
          <p className="text-carbon/50 max-w-lg mx-auto mb-10 text-base md:text-lg">
            Accede gratis a beneficios exclusivos en negocios locales de Aguascalientes.
          </p>
          <Link
            href={`${process.env.NEXT_PUBLIC_BUSINESS_URL || 'https://negocios.enplan.app'}/registro`}
            className="bg-gradient-to-r from-lima-400 via-lima to-lima-600 text-carbon font-bold px-10 py-4 rounded-full text-lg hover:brightness-95 transition-all inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-carbon focus-visible:ring-offset-2 focus-visible:ring-offset-arena"
          >
            ¡Registra tu negocio!
            <IconArrowRight size={20} />
          </Link>
        </div>
      </section>

      {/* Categories */}
      <section className="relative overflow-hidden pt-4 pb-8 px-6 md:px-8 lg:px-12 bg-arena">
        <div className="hidden lg:block absolute top-40 left-4 w-36 lg:w-44 xl:w-48 aspect-[4/5] rounded-2xl overflow-hidden shadow-xl ring-4 ring-white -rotate-6 animate-float">
          <img
            src="/assets/photos/clothes.jpg"
            alt="Ropa"
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
          />
          <span className="absolute z-10 bottom-4 left-4 rounded-full bg-[#e3bcee] px-3 py-1 text-xs font-bold text-carbon whitespace-nowrap shadow-sm">
            Ropa
          </span>
        </div>
        <div className="hidden lg:block absolute top-40 right-4 w-36 lg:w-44 xl:w-48 aspect-[4/5] rounded-2xl overflow-hidden shadow-xl ring-4 ring-white rotate-6 animate-float">
          <img
            src="/assets/photos/fitness.jpg"
            alt="Fitness"
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
          />
          <span className="absolute z-10 bottom-4 left-4 rounded-full bg-[#e3bcee] px-3 py-1 text-xs font-bold text-carbon whitespace-nowrap shadow-sm">
            Gimnasios
          </span>
        </div>
        <div className="container-landing mx-auto">
          <div className="text-center mb-14">
            <span className="text-sm font-semibold text-lima-700 uppercase tracking-wider">Categorías</span>
            <h2 className="font-montserrat font-bold text-3xl md:text-4xl mt-3 text-carbon">
              Restaurantes, gimnasios y negocios con descuento en Aguascalientes
            </h2>
          </div>
          <MobilePhotoStrip
            className="mb-8 justify-center"
            photos={[
              { src: '/assets/photos/clothes.jpg', alt: 'Ropa', label: 'Ropa' },
              { src: '/assets/photos/fitness.jpg', alt: 'Fitness', label: 'Gimnasios' },
              { src: '/assets/photos/photography.jpg', alt: 'Fotografía', label: 'Fotografía' },
            ]}
          />
          <div className="flex flex-wrap justify-center gap-x-4 gap-y-3 md:gap-x-6 md:gap-y-4 max-w-4xl mx-auto">
            {categoryWords.map((word, i) => (
              <span
                key={word}
                className="font-montserrat font-bold text-base md:text-xl whitespace-nowrap"
                style={{ color: i % 2 === 0 ? '#CDD917' : '#e3bcee' }}
              >
                {word}
              </span>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </>
  )
}
