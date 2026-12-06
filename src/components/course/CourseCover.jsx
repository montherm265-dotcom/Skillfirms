import { coverArt } from "@/lib/catalog-core";
import { BarChart3, BrainCircuit, Cog, Compass, FlaskConical, KanbanSquare } from "lucide-react";

const ICONS = { FlaskConical, Cog, KanbanSquare, BarChart3, BrainCircuit, Compass };

// A cover drawn from the course itself (coverArt, lib/catalog-core.js): its
// category colour, a pattern seeded by its slug, and its icon.
// Sizes: sm (tiny square), card (catalog card; phoneThumb = icon only on phones),
// md (default), lg (course page header).
// The short form of a title for the cover art: the part before a colon or
// "for ...", so "Python for Data Analysis" reads "Python".
function coverTitle(title = "") {
  const t = title.split(/:\s|\s(?:for|in)\s/i)[0].trim();
  return t.length >= 4 ? t : title;
}

export default function CourseCover({ course, className = "", size = "md", phoneThumb = false }) {
  const cat = course.category;
  const Icon = ICONS[cat?.icon] ?? Cog;
  const { background, shapes, lines } = coverArt(course);
  const tiny = size === "sm";
  const pid = `g-${course.slug ?? "c"}-${size}`;
  // The tutor's own cover, when they uploaded one.
  if (course.cover_url) return (
    <div className={`relative overflow-hidden bg-secondary ${className}`}>
      <img src={course.cover_url} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
    </div>
  );
  return (
    <div className={`relative overflow-hidden ${className}`} style={{ background }}>
      <svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <defs>
          <pattern id={pid} width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r="1" fill="white" opacity="0.13" /></pattern>
          <radialGradient id={`${pid}-l`} cx="85%" cy="10%" r="70%"><stop offset="0" stopColor="white" stopOpacity="0.28" /><stop offset="1" stopColor="white" stopOpacity="0" /></radialGradient>
        </defs>
        <rect width="320" height="180" fill={`url(#${pid})`} />
        {shapes.map((s) => <circle key={s.i} cx={s.cx} cy={s.cy} r={s.r} fill="none" stroke="white" strokeOpacity={s.o * 1.6} strokeWidth="1.2" />)}
        {lines.map((y, i) => <line key={i} x1="0" x2="320" y1={y} y2={y + 40 - i * 20} stroke="white" strokeOpacity="0.07" strokeWidth="1" />)}
        <rect width="320" height="180" fill={`url(#${pid}-l)`} />
      </svg>
      {!tiny && <Icon aria-hidden="true" className={`absolute text-white/[0.10] ${size === "lg" ? "-bottom-10 -right-6 h-56 w-56" : "-right-5 -top-5 h-32 w-32"} ${phoneThumb ? "max-sm:hidden" : ""}`} strokeWidth={1.2} />}
      <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-black/0 to-transparent" />
      {tiny ? (
        <Icon className="absolute left-1/2 top-1/2 h-7 w-7 -translate-x-1/2 -translate-y-1/2 text-white/90 drop-shadow" strokeWidth={1.6} />
      ) : size === "card" ? (
        <>
          {/* Phone list thumb: just the icon. */}
          <Icon className={`absolute left-1/2 top-1/2 h-7 w-7 -translate-x-1/2 -translate-y-1/2 text-white/90 drop-shadow ${phoneThumb ? "sm:hidden" : "hidden"}`} strokeWidth={1.6} />
          <div className={`absolute inset-0 flex-col justify-between p-3.5 ${phoneThumb ? "hidden sm:flex" : "flex"}`}>
            <div className="flex items-start justify-between gap-2">
              <span className="rounded-full bg-black/30 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white backdrop-blur">{cat?.label}</span>
            </div>
            <div className="flex items-end gap-2.5">
              <span className="flex h-9 w-9 flex-none items-center justify-center rounded-lg bg-white/15 text-white ring-1 ring-white/25 backdrop-blur-sm"><Icon className="h-[18px] w-[18px]" strokeWidth={1.8} /></span>
              <p className="line-clamp-3 min-w-0 pr-6 text-[17px] font-extrabold leading-[1.1] tracking-[-0.02em] text-white drop-shadow-[0_1px_8px_rgba(0,0,0,0.35)]">{coverTitle(course.title)}</p>
            </div>
          </div>
        </>
      ) : (
        <>
          <span className={`absolute flex items-center justify-center rounded-xl bg-white/15 text-white ring-1 ring-white/25 backdrop-blur-sm ${size === "lg" ? "bottom-5 left-5 h-14 w-14" : "bottom-3 left-3 h-10 w-10"}`}>
            <Icon className={size === "lg" ? "h-7 w-7" : "h-5 w-5"} strokeWidth={1.7} />
          </span>
          <span className={`absolute left-3 top-3 rounded-full bg-black/30 px-2 py-0.5 font-semibold uppercase tracking-wide text-white backdrop-blur ${size === "lg" ? "text-[11px]" : "text-[10px]"}`}>{cat?.label}</span>
        </>
      )}
    </div>
  );
}
