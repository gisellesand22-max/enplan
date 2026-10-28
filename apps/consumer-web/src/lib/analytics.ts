import type { User } from "@supabase/supabase-js";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

const isBrowser = typeof window !== "undefined";

export function trackPageView() {
  if (!isBrowser) return;
  window.gtag?.("event", "page_view");
  window.fbq?.("track", "PageView");
}

// Supabase doesn't expose a distinct "just signed up" auth event — created_at
// and last_sign_in_at land within a few seconds of each other only for a
// brand-new account, so that gap is the signal we use instead.
export function trackSignUpIfFresh(user: User) {
  if (!isBrowser || !user.created_at || !user.last_sign_in_at) return;

  const createdAt = new Date(user.created_at).getTime();
  const lastSignInAt = new Date(user.last_sign_in_at).getTime();
  if (Math.abs(lastSignInAt - createdAt) > 5000) return;

  const dedupeKey = `enplan_signup_tracked_${user.id}`;
  if (sessionStorage.getItem(dedupeKey)) return;
  sessionStorage.setItem(dedupeKey, "1");

  window.gtag?.("event", "sign_up", { method: user.app_metadata?.provider ?? "email" });
  window.fbq?.("track", "CompleteRegistration");
}
