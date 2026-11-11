import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Menu } from "lucide-react";
import { z } from "zod";
import type { Business } from "@/lib/enplan-data";
import { fetchNegocios } from "@/lib/negocios";
import { MobileShell, Logo } from "@/components/enplan/MobileShell";
import { MapBackdrop } from "@/components/enplan/MapBackdrop";
import { BusinessCard } from "@/components/enplan/BusinessCard";
import { enplanActions, useEnplanStore } from "@/lib/enplan-store";

const search = z.object({
  preview: z.string().optional(),
});

export const Route = createFileRoute("/")({
  validateSearch: search,
  loader: () => fetchNegocios(),
  head: () => ({
    meta: [
      { title: "enplan. — Descubre beneficios en Aguascalientes" },
      {
        name: "description",
        content:
          "Explora promociones exclusivas y verificables en restaurantes, gimnasios, bares y servicios en Aguascalientes.",
      },
      { property: "og:title", content: "enplan. — Beneficios en Aguascalientes" },
      {
        property: "og:description",
        content: "Promociones exclusivas en negocios locales de Aguascalientes.",
      },
    ],
  }),
  component: HomePage,
});

type CatChip = {
  key: string;
  label: string;
  icon: string;
  match?: (b: Business) => boolean;
};

const CHIPS: CatChip[] = [
  { key: "Todos", label: "Top", icon: "/assets/icons/categories/todos-v2.png" },
  { key: "Comida", label: "Comida", icon: "/assets/icons/categories/comida-v2.png", match: (b) => b.category === "Comida" },
  { key: "Belleza", label: "Belleza", icon: "/assets/icons/categories/belleza.png", match: (b) => b.category === "Belleza" },
  { key: "Fitness", label: "Fitness", icon: "/assets/icons/categories/fitness.png", match: (b) => b.category === "Fitness" },
  { key: "Ocio", label: "Ocio", icon: "/assets/icons/categories/ocio.png", match: (b) => b.category === "Ocio" },
  { key: "Tiendas", label: "Tiendas", icon: "/assets/icons/categories/tiendas.png", match: (b) => b.category === "Tiendas" },
  { key: "Servicios", label: "Servicios", icon: "/assets/icons/categories/servicios.png", match: (b) => b.category === "Servicios" },
];

function HomePage() {
  const businesses = Route.useLoaderData();
  const { preview } = Route.useSearch();
  const [active, setActive] = useState<string>("Todos");
  const { user, sessionLoading } = useEnplanStore();
  const [googleLoading, setGoogleLoading] = useState(false);

  const planRank: Record<string, number> = { Premium: 0, Pro: 1, "Básico": 2 };
  const base =
    active === "Todos"
      ? businesses
      : businesses.filter(CHIPS.find((c) => c.key === active)?.match ?? (() => false));
  const filtered = [...base].sort((a, b) => {
    // Cortesía ("amigo" link) negocios get temporary top priority ahead of
    // the usual plan-based ordering, regardless of which plan they're on.
    if (a.cortesia !== b.cortesia) return a.cortesia ? -1 : 1;
    const r = (planRank[a.plan] ?? 99) - (planRank[b.plan] ?? 99);
    return r !== 0 ? r : a.name.localeCompare(b.name, "es");
  });

  const locked =
    active !== "Todos" && (preview === "locked" || (!sessionLoading && !user));

  const handleGoogle = async () => {
    setGoogleLoading(true);
    const result = await enplanActions.signInWithGoogle();
    if (result.error) setGoogleLoading(false);
  };


  return (
    <MobileShell>
      <MapBackdrop />
      <div
        className="pointer-events-none fixed left-1/2 top-0 z-[1] h-56 w-full max-w-[430px] -translate-x-1/2 bg-gradient-to-b from-[#9fc9ef]/35 to-transparent"
      />
      <div className="relative z-10">
      <header className="flex items-center justify-between px-5 pt-10 pb-4">
        <Logo />
        <Link
          to="/ajustes"
          aria-label="Ajustes"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-sm"
        >
          <Menu size={20} className="text-[#2B2B23]" />
        </Link>
      </header>

      {/* Category chips */}
      <div className="flex justify-between gap-1 px-4 pb-5">
        {CHIPS.map((c) => {
          const isActive = active === c.key;
          return (
            <button
              key={c.key}
              type="button"
              onClick={() => setActive(c.key)}
              className="flex min-w-0 flex-1 flex-col items-center gap-1 px-0.5 py-2"
            >
              <img
                src={c.icon}
                alt=""
                className="h-8 w-8 rounded-xl object-contain"
              />
              <span
                className="text-[9px] leading-none whitespace-nowrap"
                style={{
                  fontFamily: '"Inter", system-ui, sans-serif',
                  color: "#2B2B23",
                  fontWeight: isActive ? 700 : 500,
                  textDecoration: isActive ? "underline" : "none",
                  textDecorationColor: "#CDD917",
                  textDecorationThickness: "2px",
                  textUnderlineOffset: "3px",
                }}
              >
                {c.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Business listing */}
      <section className="relative px-5 pt-2 pb-6">
        {active === "Todos" && (
          <h2
            className="mb-3 flex items-center gap-1.5 font-display font-bold text-[#2B2B23]"
            style={{ fontSize: "18px" }}
          >
            <img
              src="/assets/icons/misc/destacados-v2.png"
              alt=""
              className="h-6 w-6 object-contain"
            />
            Top
          </h2>
        )}
        <div
          className={`grid grid-cols-2 gap-3 ${locked ? "pointer-events-none blur-sm select-none" : ""}`}
          aria-hidden={locked}
        >
          {filtered.map((b) => (
            <BusinessCard key={b.id} business={b} />
          ))}
        </div>
        {!locked && filtered.length === 0 && (
          <div className="rounded-2xl bg-white p-6 text-center text-sm text-[#2B2B23]/60">
            Pronto agregaremos negocios en esta categoría.
          </div>
        )}
      </section>

      {/* Business owner CTA */}
      <section className="px-5 pb-6">
        <div className="rounded-2xl bg-white p-5 text-center shadow-sm">
          <p className="font-display text-base font-bold text-[#2B2B23]">
            ¿Tienes un negocio?
          </p>
          <p
            className="mt-1 text-sm text-[#2B2B23]/60"
            style={{ fontFamily: '"Inter", system-ui, sans-serif' }}
          >
            Regístralo y obtén más visitas con enplan.
          </p>
          <a
            href="https://negocios.enplan.app/registro"
            className="mt-4 inline-block rounded-full bg-[#CDD917] px-6 py-2.5 font-display text-sm font-bold text-[#2B2B23]"
          >
            Regístralo
          </a>
        </div>
      </section>

      {locked && (
        <div className="pointer-events-none fixed inset-x-0 top-0 bottom-0 z-20 mx-auto flex w-full max-w-[430px] items-center justify-center px-8">
          <div className="pointer-events-auto w-full rounded-3xl bg-white p-6 text-center shadow-xl">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#CDD917]/20">
              <img
                src="/assets/icons/categories/todos-v2.png"
                alt=""
                className="h-8 w-8 object-contain"
              />
            </div>
            <h3 className="font-display text-lg font-bold text-[#2B2B23]">
              Regístrate para ver los mejores descuentos de Ags.
            </h3>
            <p className="mt-1.5 text-sm text-[#2B2B23]/50">
              Crea tu cuenta y descubre nuevos planes!
            </p>
            <button
              type="button"
              onClick={handleGoogle}
              disabled={googleLoading}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-full border border-[#D6D0C4]/60 bg-white py-3 text-sm font-semibold text-[#2B2B23] shadow-sm transition-opacity disabled:opacity-60"
            >
              <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
                <path fill="#4285F4" d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.9c1.7-1.57 2.7-3.88 2.7-6.62Z" />
                <path fill="#34A853" d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.9-2.26c-.8.54-1.84.86-3.06.86-2.35 0-4.34-1.59-5.05-3.72H.96v2.33A9 9 0 0 0 9 18Z" />
                <path fill="#FBBC05" d="M3.95 10.7A5.4 5.4 0 0 1 3.67 9c0-.59.1-1.17.28-1.7V4.97H.96A9 9 0 0 0 0 9c0 1.45.35 2.83.96 4.03l2.99-2.33Z" />
                <path fill="#EA4335" d="M9 3.58c1.32 0 2.51.46 3.44 1.35l2.58-2.58C13.46.89 11.43 0 9 0A9 9 0 0 0 .96 4.97l2.99 2.33C4.66 5.17 6.65 3.58 9 3.58Z" />
              </svg>
              {googleLoading ? "Redirigiendo…" : "Continuar con Google"}
            </button>
            <Link
              to="/login"
              className="mt-3 block text-xs text-[#2B2B23]/40 underline-offset-2 hover:underline"
            >
              O regístrate con correo y contraseña
            </Link>
          </div>
        </div>
      )}
      </div>
    </MobileShell>
  );
}
