import { SF_MARK_PATH, SF_MARK_VIEWBOX } from "@/components/brand/sfMark";
import HolidayBadge, { HolidayShine } from "@/components/HolidayBadge";
import { useHolidayLogo } from "@/lib/useHolidayLogo";

// The SF mark as an image, used to mask the holiday shine to its shape.
const SF_MASK = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${SF_MARK_VIEWBOX}"><path d="${SF_MARK_PATH}"/></svg>`)}`;

// The SF mark, in the current text colour (dark on light, white on navy).
export default function Logo({ className = "h-[18px] w-auto" }) {
  return (
    <svg viewBox={SF_MARK_VIEWBOX} className={className} fill="currentColor" aria-hidden="true">
      <path d={SF_MARK_PATH} />
    </svg>
  );
}

// The mark for any holiday (or none): designer artwork when it exists in
// src/assets/holiday-logos/, else the SF mark with that day's small badge.
// dark: true/false forces a variant (preview page); undefined follows the theme.
export function LogoMark({ holiday = null, artwork = null, size = 20, alt = "", dark }) {
  const light = dark === true ? "hidden" : dark === false ? "" : "dark:hidden";
  const night = dark === true ? "" : dark === false ? "hidden" : "hidden dark:block";
  const color = dark === true ? "text-white" : dark === false ? "text-[#0b1020]" : "";
  return (
    <span className={`relative flex flex-none items-center justify-center ${color}`} style={{ width: size * 1.25, height: size * 1.1 }}>
      {artwork ? (
        <>
          <img src={artwork.light ?? artwork.dark} alt={alt} className={`absolute inset-0 h-full w-full object-contain ${artwork.dark ? light : ""}`} />
          {artwork.dark && <img src={artwork.dark} alt={alt} className={`absolute inset-0 h-full w-full object-contain ${night}`} />}
        </>
      ) : (
        <>
          <Logo className="h-auto w-full" />
          {alt && <span className="sr-only">{alt}</span>}
          {holiday && <HolidayShine holiday={holiday} mask={SF_MASK} size={size} />}
          {holiday && <HolidayBadge holiday={holiday} size={size} />}
        </>
      )}
      {artwork && holiday && <HolidayShine holiday={holiday} mask={artwork.light ?? artwork.dark} size={size} />}
    </span>
  );
}

// The header logo: on U.S. worker and profession appreciation days
// (src/config/holidayLogos.js) it gets that day's badge, plus a thank-you
// note on hover/focus. Normal days look exactly as before.
export function HeaderLogo() {
  const { holiday, all, artwork } = useHolidayLogo();
  return (
    <>
      <LogoMark holiday={holiday} artwork={artwork} size={17} />
      {holiday && (
        <span role="tooltip"
          className="pointer-events-none invisible absolute left-0 top-full z-50 mt-2 w-64 translate-y-1 rounded-xl border border-border bg-card p-3 text-left font-sans opacity-0 shadow-lg transition-all duration-150 group-hover/logo:visible group-hover/logo:translate-y-0 group-hover/logo:opacity-100 group-focus-visible/logo:visible group-focus-visible/logo:translate-y-0 group-focus-visible/logo:opacity-100">
          {all.map((h) => (
            <span key={h.id} className="block [&+&]:mt-2.5 [&+&]:border-t [&+&]:border-border [&+&]:pt-2.5">
              <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-foreground">
                <span className="h-1.5 w-1.5 rounded-full ring-1 ring-border" style={{ background: h.color }} />{h.name}
              </span>
              <span className="mt-1 block text-[13px] font-normal leading-snug text-foreground/80">{h.thanks}</span>
            </span>
          ))}
        </span>
      )}
    </>
  );
}

// "Skillfirms home. Thank you, doctors ..." for screen readers on those days.
export function useLogoLabel() {
  const { holiday, all } = useHolidayLogo();
  return holiday ? `Skillfirms home. ${all.map((h) => h.label).join(" · ")}` : undefined;
}
