import { useEffect, useRef } from "react";

const SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY;
export const turnstileOn = Boolean(SITE_KEY);

// Cloudflare Turnstile: a privacy-friendly bot check, usually invisible.
// Off until VITE_TURNSTILE_SITE_KEY is set (and the secret is added in
// Supabase Auth > Bot and abuse protection).
export default function Turnstile({ onToken }) {
  const box = useRef(null);
  useEffect(() => {
    if (!SITE_KEY) return undefined;
    let id = null;
    const render = () => {
      if (!window.turnstile || !box.current || id) return;
      id = window.turnstile.render(box.current, { sitekey: SITE_KEY, callback: onToken, "expired-callback": () => onToken(null), appearance: "interaction-only" });
    };
    if (window.turnstile) render();
    else if (!document.getElementById("cf-turnstile")) {
      const s = document.createElement("script");
      s.id = "cf-turnstile";
      s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      s.async = true;
      s.onload = render;
      document.head.appendChild(s);
    } else document.getElementById("cf-turnstile").addEventListener("load", render);
    return () => { if (id && window.turnstile) window.turnstile.remove(id); };
  }, [onToken]);
  if (!SITE_KEY) return null;
  return <div ref={box} className="mt-4" />;
}
