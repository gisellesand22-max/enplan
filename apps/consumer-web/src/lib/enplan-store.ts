import { useSyncExternalStore } from "react";
import { supabase } from "./supabase";
import { trackSignUpIfFresh } from "./analytics";

export type ActiveBenefit = {
  id: string;
  businessId: string;
  businessName: string;
  promoType: string;
  promoTitle: string;
  code: string;
  activatedAt: number;
  expiresAt: number;
  status: "active" | "used" | "expired";
  ahorroCalculado: number;
};

type User = {
  id: string;
  name: string;
  email: string;
};

export type LoyaltyCard = {
  promoId: string;
  businessId: string;
  businessName: string;
  businessLogoUrl: string | null;
  promoTitle: string;
  sellos: number;
  sellosRequeridos: number;
  ciclosCompletados: number;
};

type State = {
  user: User | null;
  sessionLoading: boolean;
  benefits: ActiveBenefit[];
  savedPlaces: string[];
  loyaltyCards: LoyaltyCard[];
};

const isBrowser = typeof window !== "undefined";

const OAUTH_NEXT_KEY = "enplan_oauth_next";

// Reads and clears the post-OAuth redirect target stashed by
// signInWithGoogle(). Call once, right when you're about to use it.
export function consumeOauthNext(): string | null {
  if (!isBrowser) return null;
  const next = sessionStorage.getItem(OAUTH_NEXT_KEY);
  if (next) sessionStorage.removeItem(OAUTH_NEXT_KEY);
  return next;
}

const initial: State = {
  user: null,
  sessionLoading: true,
  benefits: [],
  savedPlaces: [],
  loyaltyCards: [],
};

let state: State = initial;
const listeners = new Set<() => void>();

function emit() {
  for (const l of listeners) l();
}

function loadSaved() {
  if (!isBrowser) return;
  try {
    const raw = window.localStorage.getItem("enplan-saved");
    if (raw) state = { ...state, savedPlaces: JSON.parse(raw) };
  } catch {}
}

function persistSaved() {
  if (!isBrowser) return;
  try {
    window.localStorage.setItem("enplan-saved", JSON.stringify(state.savedPlaces));
  } catch {}
}

async function loadSavedFromDb(authUserId: string) {
  const { data } = await supabase.from("guardados").select("negocio_id").eq("user_id", authUserId);
  if (!data) return;
  state = { ...state, savedPlaces: data.map((row) => row.negocio_id) };
  emit();
}

async function loadUserRow(authUserId: string, fallbackEmail: string) {
  const { data } = await supabase
    .from("users")
    .select("id, nombre, email")
    .eq("id", authUserId)
    .single();

  state = {
    ...state,
    user: data
      ? { id: data.id, name: data.nombre, email: data.email }
      : { id: authUserId, name: fallbackEmail.split("@")[0] ?? "Usuario", email: fallbackEmail },
    sessionLoading: false,
  };
  emit();
  loadSavedFromDb(authUserId);
}

let authInitialized = false;
function ensureAuthInitialized() {
  if (authInitialized || !isBrowser) return;
  authInitialized = true;

  supabase.auth.getSession().then(({ data: { session } }) => {
    if (session?.user) {
      loadUserRow(session.user.id, session.user.email ?? "");
    } else {
      state = { ...state, user: null, sessionLoading: false };
      emit();
    }
  });

  supabase.auth.onAuthStateChange((_event, session) => {
    if (session?.user) {
      trackSignUpIfFresh(session.user);
      loadUserRow(session.user.id, session.user.email ?? "");
    } else {
      state = { ...state, user: null, benefits: [], sessionLoading: false };
      loadSaved();
      emit();
    }
  });
}

let savedLoaded = false;
function ensureLoaded() {
  ensureAuthInitialized();
  if (savedLoaded || !isBrowser) return;
  loadSaved();
  savedLoaded = true;
}

function subscribe(fn: () => void) {
  ensureLoaded();
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function getSnapshot() {
  ensureLoaded();
  return state;
}

function getServerSnapshot() {
  return initial;
}

export function useEnplanStore() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export const enplanActions = {
  async signUp(input: { email: string; password: string; nombre: string }) {
    const { data, error } = await supabase.auth.signUp({
      email: input.email,
      password: input.password,
      options: { data: { nombre: input.nombre, role: "consumidor" } },
    });
    if (error) return { error: error.message };
    if (data.session?.user) await loadUserRow(data.session.user.id, data.session.user.email ?? "");
    return { error: null };
  },
  async signIn(input: { email: string; password: string }) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: input.email,
      password: input.password,
    });
    if (error) return { error: error.message };
    if (data.session?.user) await loadUserRow(data.session.user.id, data.session.user.email ?? "");
    return { error: null };
  },
  async resetPassword(email: string) {
    const redirectTo = `${window.location.origin}/reset-password`;
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo });
    if (error) return { error: error.message };
    return { error: null };
  },
  async signInWithGoogle(next?: string) {
    // Supabase rewrites the URL (strips ?code=... and everything else in the
    // query string with it) right after processing the OAuth callback, so a
    // ?next=... param doesn't reliably survive the round-trip to Google and
    // back. Stash it in sessionStorage instead — login.tsx reads it from
    // there once the session lands.
    if (isBrowser && next) {
      sessionStorage.setItem(OAUTH_NEXT_KEY, next);
    }
    const redirectTo = `${window.location.origin}/login`;
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo },
    });
    if (error) return { error: error.message };
    return { error: null };
  },
  async logout() {
    await supabase.auth.signOut();
    state = { ...state, user: null, benefits: [], loyaltyCards: [] };
    emit();
  },
  async updateUser(patch: { name?: string; email?: string }) {
    if (!state.user) return { error: "No hay sesión" };
    if (patch.name) {
      const { error } = await supabase.from("users").update({ nombre: patch.name }).eq("id", state.user.id);
      if (error) return { error: error.message };
      state = { ...state, user: { ...state.user, name: patch.name } };
      emit();
    }
    if (patch.email) {
      const { error } = await supabase.auth.updateUser({ email: patch.email });
      if (error) return { error: error.message };
      // Supabase manda un correo de confirmación al nuevo email; no se refleja hasta confirmarlo.
    }
    return { error: null };
  },
  async refreshBenefits() {
    if (!state.user) return;
    const { data } = await supabase
      .from("activaciones")
      .select(
        "id, codigo_validacion, timestamp_activacion, timestamp_expiracion, estado, ahorro_calculado, negocios(id, nombre), promociones(tipo, titulo, valor)",
      )
      .eq("user_id", state.user.id)
      .order("timestamp_activacion", { ascending: false });

    state = {
      ...state,
      benefits: (data ?? []).map((row: any) => ({
        id: row.id,
        businessId: row.negocios?.id ?? "",
        businessName: row.negocios?.nombre ?? "",
        promoType: row.promociones?.valor ?? row.promociones?.tipo ?? "",
        promoTitle: row.promociones?.titulo ?? "",
        code: row.codigo_validacion,
        activatedAt: new Date(row.timestamp_activacion).getTime(),
        expiresAt: new Date(row.timestamp_expiracion).getTime(),
        status: row.estado === "activa" ? "active" : row.estado === "usada" ? "used" : "expired",
        ahorroCalculado: Number(row.ahorro_calculado ?? 0),
      })),
    };
    emit();
  },
  async refreshLoyaltyCards() {
    if (!state.user) return;
    const { data } = await supabase
      .from("tarjetas_sellos")
      .select(
        "promo_id, negocio_id, sellos, ciclos_completados, negocios(nombre, logo_url), promociones(titulo, sellos_requeridos)",
      )
      .eq("user_id", state.user.id)
      .order("updated_at", { ascending: false });

    state = {
      ...state,
      loyaltyCards: (data ?? []).map((row: any) => ({
        promoId: row.promo_id,
        businessId: row.negocio_id,
        businessName: row.negocios?.nombre ?? "",
        businessLogoUrl: row.negocios?.logo_url ?? null,
        promoTitle: row.promociones?.titulo ?? "",
        sellos: row.sellos,
        sellosRequeridos: row.promociones?.sellos_requeridos ?? 0,
        ciclosCompletados: row.ciclos_completados,
      })),
    };
    emit();
  },
  async solicitarSello(promoId: string): Promise<{ error: string | null; yaExistia?: boolean }> {
    const { data, error } = await supabase.rpc("solicitar_sello", { p_promo_id: promoId });
    if (error) return { error: error.message };
    if (!data?.success) return { error: data?.error ?? "No se pudo sellar la visita" };
    return { error: null, yaExistia: data.ya_existia };
  },
  async toggleSaved(businessId: string) {
    const isSaved = state.savedPlaces.includes(businessId);
    state = {
      ...state,
      savedPlaces: isSaved
        ? state.savedPlaces.filter((id) => id !== businessId)
        : [...state.savedPlaces, businessId],
    };
    emit();

    if (!state.user) {
      persistSaved();
      return;
    }

    if (isSaved) {
      await supabase.from("guardados").delete().eq("user_id", state.user.id).eq("negocio_id", businessId);
    } else {
      await supabase.from("guardados").insert({ user_id: state.user.id, negocio_id: businessId });
    }
  },
  async logShareEvent(tipo: "promo" | "referido", negocioId?: string) {
    if (!state.user) return;
    await supabase.from("share_events").insert({ user_id: state.user.id, negocio_id: negocioId ?? null, tipo });
  },
};

export function formatCountdown(expiresAt: number) {
  const ms = Math.max(0, expiresAt - Date.now());
  const hours = Math.floor(ms / (60 * 60 * 1000));
  const minutes = Math.floor((ms % (60 * 60 * 1000)) / (60 * 1000));
  return `${hours}h ${minutes.toString().padStart(2, "0")}m`;
}
