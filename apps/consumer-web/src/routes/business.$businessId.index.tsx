import { createFileRoute, Link, notFound, useNavigate, useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { MapPin, Clock, ArrowLeft, Heart, X, ChevronLeft, ChevronRight } from "lucide-react";
import {
  IconPhone,
  IconWorld,
  IconBrandWhatsapp,
  IconBrandInstagram,
  IconBrandTiktok,
} from "@tabler/icons-react";
import type { Business } from "@/lib/enplan-data";
import { fetchNegocio } from "@/lib/negocios";
import { enplanActions, useEnplanStore } from "@/lib/enplan-store";
import { MobileShell, Logo } from "@/components/enplan/MobileShell";
import { MapBackdrop } from "@/components/enplan/MapBackdrop";

export const Route = createFileRoute("/business/$businessId/")({
  loader: async ({ params }): Promise<{ business: Business }> => {
    const business = await fetchNegocio(params.businessId);
    if (!business) throw notFound();
    return { business };
  },
  head: ({ loaderData }) => {
    const b = loaderData?.business;
    const title = b ? `${b.name} — enplan.` : "Negocio — enplan.";
    const desc = b
      ? `${b.name} en Aguascalientes: ${b.promos[0]?.title ?? "promociones exclusivas"}.`
      : "Negocio en enplan.";
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
      ],
    };
  },
  notFoundComponent: () => (
    <MobileShell showNav={false}>
      <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
        <p className="font-display text-xl font-bold">Negocio no encontrado</p>
        <Link to="/" className="mt-4 rounded-full bg-[#CDD917] px-5 py-2 text-sm font-semibold text-[#2B2B23]">
          Volver al inicio
        </Link>
      </div>
    </MobileShell>
  ),
  errorComponent: ({ reset }) => {
    const router = useRouter();
    return (
      <MobileShell showNav={false}>
        <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
          <p className="font-display text-lg font-bold">No pudimos cargar el negocio</p>
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="mt-4 rounded-full bg-[#CDD917] px-5 py-2 text-sm font-semibold text-[#2B2B23]"
          >
            Reintentar
          </button>
        </div>
      </MobileShell>
    );
  },
  component: BusinessPage,
});

const bodyFont = { fontFamily: '"Inter", system-ui, sans-serif' as const };
const WA_MESSAGE = "Hola, vi tu negocio en enplan. y me gustaría más información";

function BusinessPage() {
  const { business } = Route.useLoaderData() as { business: Business };
  const { user, savedPlaces, loyaltyCards } = useEnplanStore();
  const saved = savedPlaces.includes(business.id);
  const navigate = useNavigate();
  const [sellando, setSellando] = useState<string | null>(null);
  const [selladoMsg, setSelladoMsg] = useState<string | null>(null);
  const [openPhotoIndex, setOpenPhotoIndex] = useState<number | null>(null);

  useEffect(() => {
    if (user) enplanActions.refreshLoyaltyCards();
  }, [user?.id]);

  const handleActivate = (promoId: string) => {
    if (!user) {
      navigate({
        to: "/login",
        search: { next: `/business/${business.id}/activate/${promoId}` },
      });
      return;
    }
    navigate({
      to: "/business/$businessId/activate/$promoId",
      params: { businessId: business.id, promoId },
    });
  };

  const handleSellar = async (promoId: string) => {
    if (!user) {
      navigate({ to: "/login", search: { next: `/business/${business.id}` } });
      return;
    }
    setSellando(promoId);
    const { error, yaExistia } = await enplanActions.solicitarSello(promoId);
    setSellando(null);
    setSelladoMsg(
      error ? error : yaExistia ? "Ya tienes una visita esperando confirmación aquí." : "¡Listo! Avísale al negocio para que confirme tu visita.",
    );
    setTimeout(() => setSelladoMsg(null), 4000);
  };

  // Cada negocio tiene SU WhatsApp (viene del dato del negocio, no hardcodeado)
  const waUrl = `https://wa.me/${business.whatsapp}?text=${encodeURIComponent(WA_MESSAGE)}`;
  const telUrl = `tel:${business.phone.replace(/\s/g, "")}`;
  const igUrl = business.instagram
    ? `https://instagram.com/${business.instagram.replace(/^@/, "")}`
    : null;
  const ttUrl = business.tiktok
    ? `https://tiktok.com/@${business.tiktok.replace(/^@/, "")}`
    : null;
  const websiteUrl = business.website || null;

  return (
    <MobileShell showNav={false}>
      <MapBackdrop blur={5} />
      <div className="relative z-10">
      {/* Top bar with back arrow + logo linking to home */}
      <div className="relative flex items-center justify-center px-4 py-3">
        <button
          type="button"
          onClick={() => navigate({ to: "/" })}
          aria-label="Regresar"
          className="absolute left-4 flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#2B2B23] shadow-sm"
        >
          <ArrowLeft size={18} />
        </button>
        <Link to="/" aria-label="Volver al inicio">
          <Logo />
        </Link>
      </div>
      {/* Header image */}
      <div className="relative">
        <div className="flex h-[220px] w-full items-center justify-center bg-[#D6D0C4] text-sm font-medium text-[#2B2B23]/50">
          {business.coverUrl ? (
            <img src={business.coverUrl} alt="" className="h-full w-full object-cover" />
          ) : (
            "Foto principal del negocio"
          )}
        </div>
        <div
          className="absolute flex h-16 w-16 items-center justify-center overflow-hidden rounded-full border-[3px] border-white bg-[#D6D0C4] text-[10px] text-[#2B2B23]/60"
          style={{ left: 16, bottom: -32 }}
        >
          {business.logoUrl ? (
            <img src={business.logoUrl} alt="" className="h-full w-full object-cover" />
          ) : (
            "Logo"
          )}
        </div>
        <button
          type="button"
          onClick={() => enplanActions.toggleSaved(business.id)}
          aria-label={saved ? "Quitar de guardados" : "Guardar lugar"}
          aria-pressed={saved}
          className={`absolute right-3 top-3 flex items-center gap-1.5 rounded-full py-2 pl-2.5 pr-3 shadow-sm transition-transform active:scale-95 ${
            saved ? "bg-[#CDD917]" : "bg-white/95"
          }`}
        >
          <Heart size={16} className={saved ? "fill-[#2B2B23] text-[#2B2B23]" : "text-[#2B2B23]/80"} />
          <span className="text-[12px] font-bold text-[#2B2B23]" style={bodyFont}>
            {saved ? "Guardado" : "Guardar"}
          </span>
        </button>
      </div>

      <div className="px-4 pt-10">
        <h1 className="font-display text-[20px] font-bold text-[#2B2B23]">
          {business.name}
        </h1>
        <span
          className="mt-1 inline-block rounded-full bg-[#FF6B35] px-2.5 py-0.5 text-xs text-white"
          style={bodyFont}
        >
          {business.category}
        </span>
        <p
          className="mt-3 line-clamp-2 text-sm text-[#2B2B23]/70"
          style={bodyFont}
        >
          {business.description}
        </p>

        <div className="mt-4 space-y-2">
          <div className="flex items-center gap-2 text-[13px] text-[#2B2B23]" style={bodyFont}>
            <Clock size={16} className="text-[#2B2B23]/60" />
            Lun–Vie 9:00–21:00
          </div>
          <div className="flex items-center gap-2 text-[13px] text-[#2B2B23]" style={bodyFont}>
            <MapPin size={16} className="text-[#2B2B23]/60" />
            {business.address}
          </div>
        </div>

        {/* Action buttons */}
        <div className="mt-5 flex items-center justify-between gap-2">
          <a
            href={telUrl}
            aria-label="Llamar"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-[#2B2B23] text-[#2B2B23]"
          >
            <IconPhone size={20} stroke={1.75} />
          </a>
          <a
            href={waUrl}
            target="_blank"
            rel="noreferrer noopener"
            aria-label="WhatsApp"
            className="flex h-11 w-11 items-center justify-center rounded-full border"
            style={{ borderColor: "#25D366", color: "#25D366" }}
          >
            <IconBrandWhatsapp size={20} stroke={1.75} />
          </a>
          {igUrl ? (
            <a
              href={igUrl}
              target="_blank"
              rel="noreferrer noopener"
              aria-label="Instagram"
              className="flex h-11 w-11 items-center justify-center rounded-full border"
              style={{ borderColor: "#E1306C", color: "#E1306C" }}
            >
              <IconBrandInstagram size={20} stroke={1.75} />
            </a>
          ) : (
            <span
              aria-hidden="true"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-[#D6D0C4] text-[#2B2B23]/30"
            >
              <IconBrandInstagram size={20} stroke={1.75} />
            </span>
          )}
          {ttUrl ? (
            <a
              href={ttUrl}
              target="_blank"
              rel="noreferrer noopener"
              aria-label="TikTok"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-[#2B2B23] text-[#2B2B23]"
            >
              <IconBrandTiktok size={20} stroke={1.75} />
            </a>
          ) : (
            <span
              aria-hidden="true"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-[#D6D0C4] text-[#2B2B23]/30"
            >
              <IconBrandTiktok size={20} stroke={1.75} />
            </span>
          )}
          {websiteUrl ? (
            <a
              href={websiteUrl}
              target="_blank"
              rel="noreferrer noopener"
              aria-label="Sitio web"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-[#2B2B23] text-[#2B2B23]"
            >
              <IconWorld size={20} stroke={1.75} />
            </a>
          ) : (
            <span
              aria-hidden="true"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-[#D6D0C4] text-[#2B2B23]/30"
            >
              <IconWorld size={20} stroke={1.75} />
            </span>
          )}
        </div>

        {/* Photo gallery */}
        {business.fotos.length > 0 && (
          <>
            <h2 className="mt-7 font-display text-base font-bold text-[#2B2B23]">El lugar...</h2>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {business.fotos.map((foto, i) => (
                <button
                  key={foto}
                  type="button"
                  onClick={() => setOpenPhotoIndex(i)}
                  aria-label={`Ver foto ${i + 1} de ${business.name}`}
                  className="aspect-square overflow-hidden rounded-lg"
                >
                  <img
                    src={foto}
                    alt={`${business.name} ${i + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          </>
        )}

        {openPhotoIndex !== null && (
          <div
            className="fixed inset-0 z-50 flex flex-col bg-black/95"
            onClick={() => setOpenPhotoIndex(null)}
          >
            <div className="flex items-center justify-between p-4">
              <span className="text-sm font-medium text-white/70">
                {openPhotoIndex + 1} / {business.fotos.length}
              </span>
              <button
                type="button"
                onClick={() => setOpenPhotoIndex(null)}
                aria-label="Cerrar"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white"
              >
                <X size={18} />
              </button>
            </div>
            <div className="relative flex flex-1 items-center justify-center px-4">
              <img
                src={business.fotos[openPhotoIndex]}
                alt={`${business.name} ${openPhotoIndex + 1}`}
                onClick={(e) => e.stopPropagation()}
                className="max-h-full max-w-full rounded-lg object-contain"
              />
              {business.fotos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setOpenPhotoIndex((i) => (i === null ? i : (i - 1 + business.fotos.length) % business.fotos.length));
                    }}
                    aria-label="Foto anterior"
                    className="absolute left-2 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white"
                  >
                    <ChevronLeft size={22} />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setOpenPhotoIndex((i) => (i === null ? i : (i + 1) % business.fotos.length));
                    }}
                    aria-label="Foto siguiente"
                    className="absolute right-2 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white"
                  >
                    <ChevronRight size={22} />
                  </button>
                </>
              )}
            </div>
          </div>
        )}

        {/* Promos */}
        <h2 className="mt-7 font-display text-base font-bold text-[#2B2B23]">
          Beneficios disponibles
        </h2>
        <div className="mt-3 space-y-3 pb-10">
          {business.promos.map((promo) => {
            if (promo.tipo === "tarjeta_sellos") {
              const card = loyaltyCards.find((c) => c.promoId === promo.id);
              const sellos = card?.sellos ?? 0;
              const requeridos = promo.sellosRequeridos ?? card?.sellosRequeridos ?? 0;
              return (
                <div key={promo.id} className="rounded-2xl bg-white p-4 shadow-sm">
                  <h3 className="font-display text-sm font-bold text-[#2B2B23]">
                    {promo.title}
                  </h3>
                  <p className="mt-1 text-[13px] text-[#2B2B23]/60" style={bodyFont}>
                    {promo.description}
                  </p>
                  {user && requeridos > 0 && (
                    <div className="mt-3 flex items-center gap-1.5">
                      {Array.from({ length: requeridos }).map((_, i) => (
                        <span
                          key={i}
                          className={`h-5 w-5 rounded-full border-2 border-[#CDD917] ${
                            i < sellos ? "bg-[#CDD917]" : "bg-transparent"
                          }`}
                        />
                      ))}
                      <span className="ml-1 text-xs font-semibold text-[#2B2B23]/50">
                        {sellos}/{requeridos}
                      </span>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => handleSellar(promo.id)}
                    disabled={sellando === promo.id}
                    className="mt-4 w-full rounded-full bg-[#CDD917] py-3 font-display text-sm font-bold text-[#2B2B23] transition-transform active:scale-[0.98] disabled:opacity-60"
                  >
                    {sellando === promo.id ? "Enviando..." : "Sellar mi visita"}
                  </button>
                  {selladoMsg && (
                    <p className="mt-2 text-center text-xs text-[#2B2B23]/60" style={bodyFont}>
                      {selladoMsg}
                    </p>
                  )}
                </div>
              );
            }
            return (
              <div key={promo.id} className="rounded-2xl bg-white p-4 shadow-sm">
                <h3 className="font-display text-sm font-bold text-[#2B2B23]">
                  {promo.title}
                </h3>
                <p className="mt-1 text-[13px] text-[#2B2B23]/60" style={bodyFont}>
                  {promo.description}
                </p>
                <button
                  type="button"
                  onClick={() => handleActivate(promo.id)}
                  className="mt-4 w-full rounded-full bg-[#CDD917] py-3 font-display text-sm font-bold text-[#2B2B23] transition-transform active:scale-[0.98]"
                >
                  Activar beneficio
                </button>
              </div>
            );
          })}
        </div>
      </div>
      </div>
    </MobileShell>
  );
}
