import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { MobileShell } from "@/components/enplan/MobileShell";
import { LegalDoc } from "@/components/enplan/LegalDoc";

export const Route = createFileRoute("/politica-de-reembolsos")({
  head: () => ({
    meta: [
      { title: "Política de reembolsos — enplan." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: PoliticaReembolsosPage,
});

const CONTENT = `
# Política de Reembolsos — enplan.

**Última actualización:** 2 de noviembre de 2026

Esta política aplica a los **negocios socios** que contratan un plan de pago (Básico, Pro o Premium) en el panel de negocio de enplan. Complementa — y no sustituye — lo establecido en nuestros **Términos y Condiciones**.

## 1. Primer mes gratis

Todo plan nuevo incluye un periodo de prueba gratuito. Si cancelas antes de que termine, no se te cobra nada. Si no cancelas, al finalizar el periodo de prueba inicia el cobro recurrente mensual de forma automática.

## 2. Sin reembolsos por periodos ya pagados

Los pagos se procesan mes a mes mediante **Stripe**. Una vez iniciado un periodo de facturación:

- No se realizan reembolsos, totales ni parciales, por el tiempo restante del periodo ya pagado.
- Cancelar tu suscripción detiene los cobros **futuros**, pero no genera devolución del mes en curso.
- Tu plan y tus promociones siguen activos hasta el final del periodo que ya pagaste, aunque hayas cancelado.

## 3. Errores de cobro

Si detectas un cargo duplicado, un monto incorrecto, o cualquier error atribuible a enplan. o a una falla técnica de cobro, contáctanos — esos casos sí se revisan y corrigen caso por caso, a diferencia de una cancelación voluntaria.

## 4. Cómo cancelar

Puedes cancelar en cualquier momento desde **Tu plan** en el panel de negocio, o escribiéndonos directamente. No hay permanencia mínima ni penalización por cancelar.

## 5. Excepciones por ley

Si la legislación aplicable en tu caso te otorga un derecho de reembolso que esta política no contempla, dicho derecho prevalece sobre lo aquí descrito.

## 6. Contacto

Para solicitudes relacionadas con cobros o cancelaciones: **hola@enplan.app** · 442 128 1914.
`;

function PoliticaReembolsosPage() {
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
