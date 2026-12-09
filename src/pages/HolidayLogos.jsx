import { Link } from "react-router-dom";
import Seo from "@/components/seo/Seo";
import { LogoMark } from "@/components/Logo";
import { HOLIDAYS, activeHolidays } from "@/config/holidayLogos";
import { holidayArtwork } from "@/lib/useHolidayLogo";

// Every holiday logo on one page, light and dark, with its next date and a
// link that previews it in the real header. Not linked anywhere; noindex.
const fmt = (d) => d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });

function nextSpan(h, now) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const s = h.span(now.getFullYear());
  return s.end >= today ? s : h.span(now.getFullYear() + 1);
}

export default function HolidayLogos() {
  const now = new Date();
  const live = new Set(activeHolidays(now).map((h) => h.id));
  const rows = HOLIDAYS.map((h) => ({ h, span: nextSpan(h, now), art: holidayArtwork(h.id) }))
    .sort((a, b) => a.span.start - b.span.start);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <Seo title="Holiday logos" description="Preview of the logo on U.S. worker appreciation days." canonical="/brand/holiday-logos" noindex />
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Brand</p>
      <h1 className="mt-1 text-3xl">Holiday logos</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
        On these days the logo thanks the people who do the work. Each row shows the badge (or custom artwork, once it's added) and the next date it appears.
        Preview any of them in the real header with <code className="rounded bg-secondary px-1">?holiday=id</code>, or a date with <code className="rounded bg-secondary px-1">?holiday=2026-09-07</code>. <code className="rounded bg-secondary px-1">?holiday=off</code> goes back to today.
      </p>

      <ul className="mt-8 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
        {rows.map(({ h, span, art }) => (
          <li key={h.id} className="grid gap-4 p-4 sm:grid-cols-[auto_1fr_auto] sm:items-center sm:p-5">
            <div className="flex gap-2">
              <span className="grid h-16 w-16 place-items-center rounded-xl border border-border bg-white"><LogoMark holiday={h} artwork={art} size={30} dark={false} /></span>
              <span className="grid h-16 w-16 place-items-center rounded-xl bg-[#0b1533]"><LogoMark holiday={h} artwork={art} size={30} dark /></span>
            </div>
            <div className="min-w-0">
              <p className="flex flex-wrap items-center gap-2 font-semibold">
                {h.name}
                {live.has(h.id) && <span className="rounded-full bg-gold-soft px-2 py-0.5 text-[11px] font-semibold text-foreground">Live today</span>}
              </p>
              <p className="text-sm text-muted-foreground">
                {span.start.getTime() === span.end.getTime() ? fmt(span.start) : `${fmt(span.start)} – ${fmt(span.end)}`}
              </p>
              <p className="mt-1 text-sm text-foreground/80">{h.thanks}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {art ? "Custom artwork" : "Placeholder badge"} · <code>{h.id}</code>
              </p>
            </div>
            <Link to={`/?holiday=${h.id}`} className="text-sm font-medium text-primary hover:underline">Preview in header</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
