import { supabase } from "@/lib/supabaseClient";

// One sign-in for Talfirms and Skillfirms (cross-app-sso Edge Function,
// migration 0228). Following a link to the sister site while signed in
// carries a one-time code (valid 2 minutes, single use) in the URL
// fragment, which the other site's /sso page trades for its own sign-in.
// Signed out, it's just a normal link.

async function createToken() {
  const { data } = await supabase.auth.getSession();
  if (!data.session) return null;
  try {
    const { data: res, error } = await supabase.functions.invoke("cross-app-sso", { body: { action: "create" } });
    return error ? null : res?.token ?? null;
  } catch {
    return null;
  }
}

// A code made ahead of time (when the app switcher opens), so the click
// itself doesn't wait for the server. Used once, and only while well
// inside its 2-minute life.
let warm = null;
const WARM_MS = 90 * 1000;

async function handoffToken() {
  if (warm && Date.now() - warm.at < WARM_MS) {
    const pending = warm.token;
    warm = null;
    const token = await pending;
    if (token) return token;
  }
  warm = null;
  return createToken();
}

const hinted = new Set();
function hint(rel, href) {
  const key = `${rel} ${href}`;
  if (hinted.has(key) || typeof document === "undefined") return;
  hinted.add(key);
  const link = document.createElement("link");
  link.rel = rel;
  link.href = href;
  if (rel === "preconnect") link.crossOrigin = "";
  document.head.appendChild(link);
}

// Get ready to jump to the sister site at `base`: open the connection,
// fetch its page, and make the sign-in code now.
export function prewarmCrossApp(base) {
  const root = String(base).replace(/\/$/, "");
  hint("preconnect", root);
  hint("prefetch", `${root}/`);
  if (warm && Date.now() - warm.at < WARM_MS) return;
  warm = { at: Date.now(), token: createToken() };
}

// The final address for a link into the sister site at `base` + `path`.
export async function crossAppHref(base, path = "/") {
  const root = String(base).replace(/\/$/, "");
  const target = new URL(path, `${root}/`);
  const next = `${target.pathname}${target.search}${target.hash}`;
  const token = await handoffToken();
  return token ? `${root}/sso#t=${encodeURIComponent(token)}&next=${encodeURIComponent(next)}` : target.toString();
}

// Open the sister site signed in. The new tab is opened straight away (so
// it isn't blocked as a pop-up) and pointed at the signed link once ready.
export function openCrossApp(base, path = "/", { newTab = true } = {}) {
  const tab = newTab ? window.open("", "_blank") : null;
  crossAppHref(base, path).then((href) => {
    if (tab) {
      tab.opener = null;
      tab.location.href = href;
    } else {
      window.location.assign(href);
    }
  });
}

// For <a onClick>: keeps normal behaviour for ctrl/cmd/middle clicks.
export function crossAppClick(base, path, options) {
  return (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    openCrossApp(base, path, options);
  };
}

// The /sso landing: trade the one-time code for a sign-in, then go on.
export async function completeCrossAppSignIn() {
  const params = new URLSearchParams(window.location.hash.slice(1));
  const token = params.get("t");
  const rawNext = params.get("next") || "/";
  const next = rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/";
  // Never leave the code in the address bar or history.
  window.history.replaceState(null, "", window.location.pathname);
  if (!token) return { next, signedIn: false };
  try {
    const { data, error } = await supabase.functions.invoke("cross-app-sso", { body: { action: "redeem", token } });
    if (error || !data?.token_hash) return { next, signedIn: false };
    const { error: verifyError } = await supabase.auth.verifyOtp({ token_hash: data.token_hash, type: "magiclink" });
    return { next, signedIn: !verifyError };
  } catch {
    return { next, signedIn: false };
  }
}

// Same, for a full sister-site URL: <a href={url} onClick={signedLinkClick(url)}>.
export function signedLinkClick(url, options) {
  if (!url) return undefined;
  const u = new URL(url);
  return crossAppClick(u.origin, `${u.pathname}${u.search}${u.hash}`, options);
}
