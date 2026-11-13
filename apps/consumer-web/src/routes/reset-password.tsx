import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { MobileShell, Logo } from "@/components/enplan/MobileShell";
import { MapBackdrop } from "@/components/enplan/MapBackdrop";
import { supabase } from "@/lib/supabase";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Restablecer contraseña — enplan." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") setReady(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres");
      return;
    }
    if (password !== confirm) {
      setError("Las contraseñas no coinciden");
      return;
    }
    setError(null);
    setLoading(true);
    const { error: err } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (err) {
      setError(err.message);
      return;
    }
    setSuccess(true);
    setTimeout(() => navigate({ to: "/login" }), 2000);
  };

  return (
    <MobileShell showNav={false}>
      <MapBackdrop area="norte" />
      <div className="relative z-10 flex min-h-screen flex-col px-6 pt-12 pb-10">
        <Logo />
        <div className="mt-12">
          <h1 className="font-display text-2xl font-extrabold text-[#2B2B23]">
            Restablecer contraseña
          </h1>
        </div>

        <div className="mt-8">
          {success ? (
            <div className="rounded-xl bg-[#CDD917]/15 px-4 py-3 text-sm text-[#2B2B23]">
              Contraseña actualizada. Redirigiendo al inicio de sesión…
            </div>
          ) : !ready ? (
            <p className="text-sm text-[#2B2B23]/60">
              Verificando enlace de recuperación…
            </p>
          ) : (
            <form onSubmit={submit} className="space-y-3">
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Nueva contraseña"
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
              <input
                type={showPassword ? "text" : "password"}
                required
                minLength={6}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="Confirma tu contraseña"
                className="w-full rounded-xl border border-[#D6D0C4]/60 bg-[#FAF8F3] px-4 py-3 text-sm outline-none focus:border-[#CDD917]"
              />
              {error && <p className="text-sm text-[#E04848]">{error}</p>}
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-full bg-[#CDD917] py-3 font-display text-sm font-bold text-[#2B2B23] disabled:opacity-60"
              >
                {loading ? "Un momento…" : "Guardar contraseña"}
              </button>
            </form>
          )}
        </div>
      </div>
    </MobileShell>
  );
}
