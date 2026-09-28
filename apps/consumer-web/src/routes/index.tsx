import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Menu } from "lucide-react";
import type { Business } from "@/lib/enplan-data";
import { fetchNegocios } from "@/lib/negocios";
import { MobileShell, Logo } from "@/components/enplan/MobileShell";
import { MapBackdrop } from "@/components/enplan/MapBackdrop";
import { BusinessCard } from "@/components/enplan/BusinessCard";

export const Route = createFileRoute("/")({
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
  { key: "Comida", label: "Comida", icon: "/assets/icons/categories/comida.png", match: (b) => b.category === "Comida" },
  { key: "Belleza", label: "Belleza", icon: "/assets/icons/categories/belleza.png", match: (b) => b.category === "Belleza" },
  { key: "Fitness", label: "Fitness", icon: "/assets/icons/categories/fitness.png", match: (b) => b.category === "Fitness" },
  { key: "Ocio", label: "Ocio", icon: "/assets/icons/categories/ocio.png", match: (b) => b.category === "Ocio" },
  { key: "Tiendas", label: "Tiendas", icon: "/assets/icons/categories/tiendas.png", match: (b) => b.category === "Tiendas" },
  { key: "Servicios", label: "Servicios", icon: "/assets/icons/categories/servicios.png", match: (b) => b.category === "Servicios" },
];

function HomePage() {
  const businesses = Route.useLoaderData();
  const [active, setActive] = useState<string>("Todos");

  const planRank: Record<string, number> = { Premium: 0, Pro: 1, "Básico": 2 };
  const base =
    active === "Todos"
      ? businesses
      : businesses.filter(CHIPS.find((c) => c.key === active)?.match ?? (() => false));
  const filtered = [...base].sort((a, b) => {
    const r = (planRank[a.plan] ?? 99) - (planRank[b.plan] ?? 99);
    return r !== 0 ? r : a.name.localeCompare(b.name, "es");
  });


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
      <div className="no-scrollbar flex snap-x snap-mandatory gap-2 overflow-x-auto px-5 pb-5">
        {CHIPS.map((c) => {
          const isActive = active === c.key;
          return (
            <button
              key={c.key}
              type="button"
              onClick={() => setActive(c.key)}
              className="flex w-16 shrink-0 snap-start flex-col items-center gap-1.5 px-1.5 py-2"
            >
              <img
                src={c.icon}
                alt=""
                className="h-10 w-10 rounded-xl object-contain"
              />
              <span
                className="text-[11px] leading-none"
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
      <section className="px-5 pt-2 pb-6">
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
        <div className="grid grid-cols-2 gap-3">
          {filtered.map((b) => (
            <BusinessCard key={b.id} business={b} />
          ))}
        </div>
        {filtered.length === 0 && (
          <div className="rounded-2xl bg-white p-6 text-center text-sm text-[#2B2B23]/60">
            Pronto agregaremos negocios en esta categoría.
          </div>
        )}
      </section>
      </div>
    </MobileShell>
  );
}
