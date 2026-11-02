import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { MobileShell } from "@/components/enplan/MobileShell";
import { LegalDoc } from "@/components/enplan/LegalDoc";

export const Route = createFileRoute("/politica-de-cookies")({
  head: () => ({
    meta: [
      { title: "Política de cookies — enplan." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: PoliticaCookiesPage,
});

const CONTENT = `
# Política de Cookies — enplan.

**Última actualización:** 2 de noviembre de 2026

Esta política explica qué cookies y tecnologías similares usamos en enplan.app, app.enplan.app y negocios.enplan.app, y complementa nuestro **Aviso de Privacidad**.

## 1. ¿Qué es una cookie?

Es un archivo pequeño que un sitio guarda en tu navegador o dispositivo para recordar información entre visitas, como tu sesión iniciada o tus preferencias.

## 2. Tipos de cookies que usamos

**Esenciales (siempre activas)**
- Mantener tu sesión iniciada (Supabase Auth).
- Recordar preferencias básicas de la interfaz.

Sin estas, la app no puede funcionar correctamente.

**Analíticas**
- **Google Analytics (GA4):** para entender cuántas personas visitan el sitio, qué páginas ven y desde qué canal llegan.

**Publicidad**
- **Meta Pixel (Facebook/Instagram):** para medir el resultado de nuestras campañas de anuncios y mostrarte contenido relevante en esas plataformas.

No usamos cookies para vender tus datos a terceros.

## 3. Cómo controlarlas

Puedes administrar o bloquear cookies desde la configuración de tu navegador. También puedes:

- Desactivar Google Analytics con el complemento de inhabilitación de Google: tools.google.com/dlpage/gaoptout
- Administrar los anuncios que ves de Meta desde tus preferencias de anuncios: facebook.com/adpreferences

Ten en cuenta que bloquear cookies esenciales puede impedir que puedas iniciar sesión o usar partes de la app.

## 4. Cambios a esta política

Podemos actualizar esta política conforme agreguemos o quitemos herramientas. La fecha de "Última actualización" al inicio refleja la versión vigente.

## 5. Contacto

Dudas sobre esta política: **hola@enplan.app** · 442 128 1914.
`;

function PoliticaCookiesPage() {
  const navigate = useNavigate();
  return (
    <MobileShell showNav={false}>
      <div className="flex items-center gap-3 px-4 pt-10 pb-2">
        <button
          type="button"
          onClick={() => navigate({ to: "/ajustes" })}
          aria-label="Regresar"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#2B2B23] shadow-sm"
        >
          <ArrowLeft size={18} />
        </button>
      </div>
      <div className="px-5 pb-10">
        <LegalDoc content={CONTENT} />
      </div>
    </MobileShell>
  );
}
