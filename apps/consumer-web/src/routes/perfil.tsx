import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Share2, LogOut, Settings, Copy, Check, Heart, ChevronRight, ChevronDown } from "lucide-react";
import { MobileShell, Logo } from "@/components/enplan/MobileShell";
import { MapBackdrop } from "@/components/enplan/MapBackdrop";
import { enplanActions, useEnplanStore, type LoyaltyCard } from "@/lib/enplan-store";

export const Route = createFileRoute("/perfil")({
  head: () => ({
    meta: [
      { title: "Mi perfil — enplan." },
      { name: "description", content: "Gestiona tu cuenta enplan." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ProfilePage,
});

const bodyFont = { fontFamily: '"Inter", system-ui, sans-serif' as const };
const REFERRAL_HANDLE = "usuario123";
const REFERRAL_LINK = `enplan.app/ref/${REFERRAL_HANDLE}`;
const REFERRAL_COUNT = 0;

function ProfilePage() {
  const { user, benefits, savedPlaces, loyaltyCards } = useEnplanStore();
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);
  const [visitedOpen, setVisitedOpen] = useState(false);
  const [completadasOpen, setCompletadasOpen] = useState(false);

  useEffect(() => {
    if (user) {
      enplanActions.refreshBenefits();
      enplanActions.refreshLoyaltyCards();
    }
  }, [user?.id]);

  if (!user) {
    return (
      <MobileShell>
        <MapBackdrop area="sur" />
        <div className="relative z-10">
        <header className="flex items-center justify-between px-5 pt-10 pb-2">
          <h1 className="font-display text-[26px] font-bold">Perfil</h1>
          <Logo />
        </header>
        <div className="flex flex-1 items-center justify-center px-6 pt-16">
          <div className="w-full rounded-2xl bg-white p-8 text-center shadow-sm">
            <p className="font-display text-base font-bold">
              Inicia sesión en enplan.
            </p>
            <p className="mt-1 text-sm text-[#2B2B23]/60" style={bodyFont}>
              Guarda beneficios, lleva tu historial y comparte con amigos.
            </p>
            <Link
              to="/login"
              className="mt-5 inline-block rounded-full bg-[#CDD917] px-6 py-2.5 font-display text-sm font-bold text-[#2B2B23]"
            >
              Iniciar sesión
            </Link>
          </div>
        </div>
        </div>
      </MobileShell>
    );
  }

  const initials = user.name.slice(0, 2).toUpperCase();
  const used = benefits.filter((b) => b.status === "used").length;
  const visited = new Set(benefits.map((b) => b.businessId)).size;
  const ahorro = benefits.reduce((sum, b) => sum + b.ahorroCalculado, 0);

  const stats = [
    { label: "Beneficios usados", value: String(used), accent: false },
    { label: "Amigos referidos", value: String(REFERRAL_COUNT), accent: false },
    { label: "Ahorro estimado", value: `~$${ahorro.toLocaleString("es-MX")}`, accent: true },
  ];

  const sortedBenefits = [...benefits].sort((a, b) => b.activatedAt - a.activatedAt);


  const copyLink = async () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(`https://${REFERRAL_LINK}`);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      } catch {}
    }
  };

  const shareReferral = async () => {
    const text = `Descarga enplan. gratis y consigue beneficios en los mejores negocios de Aguascalientes: https://${REFERRAL_LINK}`;
    if (typeof navigator !== "undefined" && (navigator as any).share) {
      try {
        await (navigator as any).share({ title: "enplan.", text });
      } catch {}
    } else {
      await copyLink();
    }
    enplanActions.logShareEvent("referido");
  };

  return (
    <MobileShell>
      <MapBackdrop area="sur" />
      <div className="relative z-10">
      <header className="flex items-center justify-between px-5 pt-10">
        <Logo />
        <Link
          to="/ajustes"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-white shadow-sm"
          aria-label="Ajustes"
        >
          <Settings size={16} className="text-[#2B2B23]" />
        </Link>
      </header>

      <div className="flex flex-col items-center px-5 pt-6 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#CDD917] font-display text-xl font-extrabold text-[#2B2B23]">
          {initials}
        </div>
        <p className="mt-3 font-display text-lg font-bold text-[#2B2B23]">{user.name}</p>
        <p className="text-sm text-[#2B2B23]/60" style={bodyFont}>{user.email}</p>
      </div>

      <section className="mt-7 px-5">
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-white p-4 shadow-sm">
            <p className="font-display text-2xl font-extrabold text-[#2B2B23]">{stats[0].value}</p>
            <p className="mt-1 text-xs text-[#2B2B23]/55" style={bodyFont}>{stats[0].label}</p>
          </div>

          <button
            type="button"
            onClick={() => setVisitedOpen((v) => !v)}
            aria-expanded={visitedOpen}
            className="rounded-2xl bg-white p-4 text-left shadow-sm transition-shadow hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <p className="font-display text-2xl font-extrabold text-[#2B2B23]">{visited}</p>
              <ChevronDown
                size={16}
                className={`text-[#2B2B23]/40 transition-transform ${visitedOpen ? "rotate-180" : ""}`}
              />
            </div>
            <p className="mt-1 text-xs text-[#2B2B23]/55" style={bodyFont}>Negocios visitados</p>
          </button>

          {stats.slice(1).map((s) => (
            <div key={s.label} className="rounded-2xl bg-white p-4 shadow-sm">
              <p className={`font-display text-2xl font-extrabold ${s.accent ? "text-[#FF6B35]" : "text-[#2B2B23]"}`}>{s.value}</p>
              <p className="mt-1 text-xs text-[#2B2B23]/55" style={bodyFont}>{s.label}</p>
            </div>
          ))}
        </div>

        {visitedOpen && (
          <div className="mt-3 space-y-2">
            {sortedBenefits.length === 0 ? (
              <p className="rounded-2xl bg-white p-4 text-center text-sm text-[#2B2B23]/50 shadow-sm" style={bodyFont}>
                Aún no has canjeado ningún cupón
              </p>
            ) : (
              sortedBenefits.map((b) => (
                <div key={b.id} className="flex items-center justify-between gap-3 rounded-xl bg-white p-3 shadow-sm">
                  <div className="min-w-0">
                    <p className="truncate font-display text-[13px] font-bold text-[#2B2B23]">{b.businessName}</p>
                    <p className="truncate text-[13px] text-[#2B2B23]/70" style={bodyFont}>{b.promoTitle}</p>
                    <p className="text-xs text-[#2B2B23]/50" style={bodyFont}>
                      {new Date(b.activatedAt).toLocaleDateString("es-MX", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 font-bold ${
                      b.status === "used" ? "bg-[#D1FAE5] text-[#059669]" : "bg-[#CDD917]/20 text-[#2B2B23]"
                    }`}
                    style={{ ...bodyFont, fontSize: "12px" }}
                  >
                    {b.status === "used" ? "Usado" : "Activo"}
                  </span>
                </div>
              ))
            )}
          </div>
        )}
      </section>

      {/* Lugares guardados */}
      <section className="mt-7 px-5">
        <Link
          to="/guardados"
          className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-sm transition-shadow hover:shadow-md"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#CDD917]/30">
            <Heart size={18} className="text-[#2B2B23]" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-display text-sm font-bold text-[#2B2B23]">Lugares guardados</p>
            <p className="text-xs text-[#2B2B23]/55" style={bodyFont}>
              {savedPlaces.length} {savedPlaces.length === 1 ? "negocio guardado" : "negocios guardados"}
            </p>
          </div>
          <ChevronRight size={18} className="text-[#2B2B23]/40" />
        </Link>
      </section>

      {/* Tarjetas de lealtad */}
      {loyaltyCards.length > 0 && (
        <section className="mt-7 px-5">
          <h2 className="mb-3 font-display text-base font-bold text-[#2B2B23]">
            Mis tarjetas de lealtad
          </h2>
          <div className="flex flex-col gap-2">
            {loyaltyCards
              .filter((c) => c.ciclosCompletados === 0)
              .map((c) => (
                <LoyaltyCardRow key={c.promoId} card={c} />
              ))}
          </div>

          {loyaltyCards.some((c) => c.ciclosCompletados > 0) && (
            <div className="mt-3">
              <button
                type="button"
                onClick={() => setCompletadasOpen((v) => !v)}
                className="flex w-full items-center justify-between rounded-2xl bg-white p-4 shadow-sm"
              >
                <span className="font-display text-sm font-bold text-[#2B2B23]">
                  Tarjetas completadas
                </span>
                <ChevronDown
                  size={18}
                  className={`text-[#2B2B23]/40 transition-transform ${completadasOpen ? "rotate-180" : ""}`}
                />
              </button>
              {completadasOpen && (
                <div className="mt-2 flex flex-col gap-2">
                  {loyaltyCards
                    .filter((c) => c.ciclosCompletados > 0)
                    .map((c) => (
                      <LoyaltyCardRow key={c.promoId} card={c} />
                    ))}
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* Referidos */}
      <section className="mt-7 px-5">
        <h2 className="mb-3 font-display text-base font-bold text-[#2B2B23]">Referidos</h2>
        <div className="rounded-2xl bg-white p-5 shadow-sm">
          <p className="font-display text-2xl font-bold text-[#FF6B35]">
            {REFERRAL_COUNT}{" "}
            <span className="text-sm font-normal text-[#2B2B23]" style={bodyFont}>
              {(REFERRAL_COUNT as number) === 1 ? "amigo referido" : "amigos referidos"}
            </span>
          </p>
          <p className="mt-1 text-sm text-[#2B2B23]/60" style={bodyFont}>
            Has referido {REFERRAL_COUNT} amigos
          </p>

          <div className="mt-4 flex items-center gap-2 rounded-full bg-[#D6D0C4] px-3 py-2">
            <code className="min-w-0 flex-1 truncate font-mono text-xs text-[#2B2B23]">
              {REFERRAL_LINK}
            </code>
            <button
              type="button"
              onClick={copyLink}
              className="flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#2B2B23]"
              style={bodyFont}
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? "Copiado" : "Copiar"}
            </button>
          </div>

          <button
            type="button"
            onClick={shareReferral}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-[#CDD917] py-3 font-display text-sm font-bold text-[#2B2B23]"
          >
            <Share2 size={16} /> Compartir link
          </button>
        </div>
      </section>

      <div className="mt-8 flex justify-center px-5 pb-10">
        <button
          type="button"
          onClick={async () => {
            if (typeof window !== "undefined" && !window.confirm("¿Cerrar sesión en enplan.?")) return;
            await enplanActions.logout();
            navigate({ to: "/" });
          }}
          className="flex items-center gap-2 text-sm font-semibold text-[#2B2B23]/50"
          style={bodyFont}
        >
          <LogOut size={15} /> Cerrar sesión
        </button>
      </div>
      </div>
    </MobileShell>
  );
}

function LoyaltyCardRow({ card }: { card: LoyaltyCard }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-sm">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#D6D0C4] text-[9px] text-[#2B2B23]/60">
        {card.businessLogoUrl ? (
          <img src={card.businessLogoUrl} alt="" className="h-full w-full object-cover" />
        ) : (
          "Logo"
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate font-display text-sm font-bold text-[#2B2B23]">{card.businessName}</p>
        <p className="truncate text-xs text-[#2B2B23]/50" style={bodyFont}>
          {card.promoTitle}
          {card.ciclosCompletados > 0 &&
            ` · Completada ${card.ciclosCompletados} ${card.ciclosCompletados === 1 ? "vez" : "veces"}`}
        </p>
        {card.sellosRequeridos > 0 && (
          <div className="mt-2 flex items-center gap-1">
            {Array.from({ length: card.sellosRequeridos }).map((_, i) => (
              <span
                key={i}
                className={`h-4 w-4 rounded-full border-2 border-[#CDD917] ${
                  i < card.sellos ? "bg-[#CDD917]" : "bg-transparent"
                }`}
              />
            ))}
            <span className="ml-1 text-xs font-semibold text-[#2B2B23]/50">
              {card.sellos}/{card.sellosRequeridos}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
