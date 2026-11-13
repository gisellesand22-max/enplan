import { createFileRoute, Link, useNavigate, useSearch } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { MobileShell, Logo } from "@/components/enplan/MobileShell";
import { MapBackdrop } from "@/components/enplan/MapBackdrop";
import { consumeOauthNext, enplanActions, useEnplanStore } from "@/lib/enplan-store";
import { z } from "zod";

const search = z.object({
  next: z.string().optional(),
});

export const Route = createFileRoute("/login")({
  validateSearch: search,
  head: () => ({
    meta: [
      { title: "Inicia sesión — enplan." },
      { name: "description", content: "Inicia sesión en enplan. para activar beneficios." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const { user, sessionLoading } = useEnplanStore();
  const { next } = useSearch({ from: "/login" });
  const navigate = useNavigate();
  const [mode, setMode] = useState<"login" | "signup" | "reset">("login");
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  // Read sessionStorage exactly once per mount — this component re-renders
  // more than once while !sessionLoading && user stays true (before the
  // navigate below actually takes effect), and consumeOauthNext() deletes
  // the key as it reads it, so a second read on a later render would see it
  // already gone and silently fall back to "/".
  const oauthNextRef = useRef<string | null | undefined>(undefined);
  if (oauthNextRef.current === undefined) {
    oauthNextRef.current = consumeOauthNext();
  }

  if (!sessionLoading && user) {
    navigate({ to: oauthNextRef.current ?? next ?? "/", replace: true });
    return null;
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    setError(null);
    setLoading(true);
    const result =
      mode === "signup"
        ? await enplanActions.signUp({ email, password, nombre: nombre || email.split("@")[0] })
        : await enplanActions.signIn({ email, password });
    setLoading(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    navigate({ to: next ?? "/", replace: true });
  };

  const submitReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setError(null);
    setLoading(true);
    const result = await enplanActions.resetPassword(email);
    setLoading(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    setResetSent(true);
  };

  const submitGoogle = async () => {
    setError(null);
    setGoogleLoading(true);
    const result = await enplanActions.signInWithGoogle(next);
    if (result.error) {
      setError(result.error);
      setGoogleLoading(false);
    }
    // On success the browser redirects to Google, so no further action here.
  };

  return (
    <MobileShell showNav={false}>
      <MapBackdrop area="norte" />
      <div className="relative z-10 flex min-h-screen flex-col px-6 pt-12 pb-10">
        <Logo />
        <div className="mt-12">
          <h1 className="font-display text-2xl font-extrabold text-[#2B2B23]">
            {mode === "signup"
              ? "Crea tu cuenta"
              : mode === "reset"
                ? "Recupera tu contraseña"
                : "Inicia sesión para activar"}
          </h1>
          <p className="mt-2 text-sm text-[#2B2B23]/60">
            {mode === "reset"
              ? "Te enviaremos un enlace a tu correo para crear una nueva contraseña."
              : "Accede a promociones exclusivas de negocios en Aguascalientes."}
          </p>
        </div>

        {mode !== "reset" && (
          <>
            <button
              type="button"
              onClick={submitGoogle}
              disabled={googleLoading || loading}
              className="mt-8 flex w-full items-center justify-center gap-2 rounded-xl border border-[#D6D0C4]/60 bg-white py-3 text-sm font-semibold text-[#2B2B23] shadow-sm transition-opacity disabled:opacity-60"
            >
              <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
                <path fill="#4285F4" d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.9c1.7-1.57 2.7-3.88 2.7-6.62Z" />
                <path fill="#34A853" d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.9-2.26c-.8.54-1.84.86-3.06.86-2.35 0-4.34-1.59-5.05-3.72H.96v2.33A9 9 0 0 0 9 18Z" />
                <path fill="#FBBC05" d="M3.95 10.7A5.4 5.4 0 0 1 3.67 9c0-.59.1-1.17.28-1.7V4.97H.96A9 9 0 0 0 0 9c0 1.45.35 2.83.96 4.03l2.99-2.33Z" />
                <path fill="#EA4335" d="M9 3.58c1.32 0 2.51.46 3.44 1.35l2.58-2.58C13.46.89 11.43 0 9 0A9 9 0 0 0 .96 4.97l2.99 2.33C4.66 5.17 6.65 3.58 9 3.58Z" />
              </svg>
              {googleLoading ? "Redirigiendo…" : "Continuar con Google"}
            </button>

            <div className="mt-4 flex items-center gap-3 text-xs text-[#2B2B23]/40">
              <div className="h-px flex-1 bg-[#D6D0C4]/60" />
              o
              <div className="h-px flex-1 bg-[#D6D0C4]/60" />
            </div>
          </>
        )}

        {mode === "reset" ? (
          resetSent ? (
            <div className="mt-4 rounded-xl bg-[#CDD917]/15 px-4 py-3 text-sm text-[#2B2B23]">
              Te enviamos un enlace a <strong>{email}</strong> para que crees una
              contraseña nueva. Revisa tu bandeja de entrada (y spam).
            </div>
          ) : (
            <form onSubmit={submitReset} className="mt-4 space-y-3">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tucorreo@ejemplo.com"
                className="w-full rounded-xl border border-[#D6D0C4]/60 bg-[#FAF8F3] px-4 py-3 text-sm outline-none focus:border-[#CDD917]"
              />
              {error && <p className="text-sm text-[#E04848]">{error}</p>}
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-full bg-[#CDD917] py-3 font-display text-sm font-bold text-[#2B2B23] disabled:opacity-60"
              >
                {loading ? "Un momento…" : "Enviar enlace"}
              </button>
            </form>
          )
        ) : (
          <form onSubmit={submit} className="mt-4 space-y-3">
            {mode === "signup" && (
              <input
                type="text"
                required
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Tu nombre"
                className="w-full rounded-xl border border-[#D6D0C4]/60 bg-[#FAF8F3] px-4 py-3 text-sm outline-none focus:border-[#CDD917]"
              />
            )}
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tucorreo@ejemplo.com"
              className="w-full rounded-xl border border-[#D6D0C4]/60 bg-[#FAF8F3] px-4 py-3 text-sm outline-none focus:border-[#CDD917]"
            />
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Contraseña"
                className="w-full rounded-xl border border-[#D6D0C4]/60 bg-[#FAF8F3] px-4 py-3 pr-11 text-sm outline-none focus:border-[#CDD917]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-[#2B2B23]/40 hover:text-[#2B2B23]/70"
                aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                tabIndex={-1}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {mode === "login" && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setResetSent(false);
                    setMode("reset");
                  }}
                  className="text-sm font-medium text-[#2B2B23]/50 hover:text-[#2B2B23]"
                >
                  ¿Olvidaste tu contraseña?
                </button>
              </div>
            )}
            {error && <p className="text-sm text-[#E04848]">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-[#CDD917] py-3 font-display text-sm font-bold text-[#2B2B23] disabled:opacity-60"
            >
              {loading ? "Un momento…" : mode === "signup" ? "Crear cuenta" : "Entrar"}
            </button>
          </form>
        )}

        <p className="mt-6 text-center text-sm text-[#2B2B23]/60">
          {mode === "reset" ? (
            <button
              type="button"
              onClick={() => {
                setError(null);
                setResetSent(false);
                setMode("login");
              }}
              className="font-semibold text-[#2B2B23] underline-offset-4 hover:underline"
            >
              Volver al inicio de sesión
            </button>
          ) : (
            <>
              {mode === "signup" ? "¿Ya tienes cuenta?" : "¿No tienes cuenta?"}{" "}
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setMode((m) => (m === "signup" ? "login" : "signup"));
                }}
                className="font-semibold text-[#2B2B23] underline-offset-4 hover:underline"
              >
                {mode === "signup" ? "Inicia sesión" : "Regístrate"}
              </button>
            </>
          )}
        </p>

        <Link to="/" className="mt-auto pt-10 text-center text-xs text-[#2B2B23]/40">
          Volver al inicio
        </Link>
      </div>
    </MobileShell>
  );
}
