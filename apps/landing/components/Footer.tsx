import Link from 'next/link'
import { IconBrandInstagram, IconBrandTiktok } from '@tabler/icons-react'
import { Logo } from './Logo'

export function Footer() {
  return (
    <footer className="border-t border-carbon text-carbon/80 py-12 px-6 md:px-8">
      <div className="container-landing mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start gap-8">
          <div>
            <Logo size="md" />
            <p className="text-sm text-carbon/50 mt-2">Beneficios locales, verificados y reales.</p>
            <div className="flex gap-3 mt-4">
              <a
                href="https://www.instagram.com/enplan.ags/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="enplan. en Instagram"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-carbon/15 text-carbon/60 hover:border-carbon/40 hover:text-carbon transition-colors"
              >
                <IconBrandInstagram size={18} />
              </a>
              <a
                href="https://www.tiktok.com/@enplan.app"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="enplan. en TikTok"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-carbon/15 text-carbon/60 hover:border-carbon/40 hover:text-carbon transition-colors"
              >
                <IconBrandTiktok size={18} />
              </a>
            </div>
          </div>

          <div className="flex gap-12">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-carbon/40 uppercase tracking-wider">Plataforma</p>
              <Link href="/" className="block text-sm hover:text-carbon transition-colors">
                Inicio
              </Link>
              <Link href="/become-a-partner" className="block text-sm hover:text-carbon transition-colors">
                Para Negocios
              </Link>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-carbon/40 uppercase tracking-wider">Legal</p>
              <a href="https://app.enplan.app/privacidad" className="block text-sm text-carbon/50 hover:text-carbon transition-colors">
                Privacidad
              </a>
              <a href="https://app.enplan.app/terminos" className="block text-sm text-carbon/50 hover:text-carbon transition-colors">
                Términos
              </a>
              <a href="https://app.enplan.app/politica-de-cookies" className="block text-sm text-carbon/50 hover:text-carbon transition-colors">
                Cookies
              </a>
              <a href="https://app.enplan.app/politica-de-reembolsos" className="block text-sm text-carbon/50 hover:text-carbon transition-colors">
                Reembolsos
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-carbon/10 mt-8 pt-6 flex flex-col sm:flex-row justify-between items-center gap-2">
          <p className="text-xs text-carbon/40">
            © {new Date().getFullYear()} enplan. Todos los derechos reservados.
          </p>
          <p className="text-xs text-carbon/40">Hecho con orgullo en Aguascalientes</p>
        </div>
      </div>
    </footer>
  )
}
