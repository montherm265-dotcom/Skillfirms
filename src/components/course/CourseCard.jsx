import { Link } from "react-router-dom";
import { Bookmark, BookmarkCheck, CheckCircle2, Star } from "lucide-react";
import CourseCover from "@/components/course/CourseCover";
import { formatHours, priceLabel, teacherOf } from "@/lib/catalog";
import { SF_MARK_PATH, SF_MARK_VIEWBOX } from "@/components/brand/sfMark";

const LEVEL = { beginner: "Beginner", intermediate: "Intermediate", advanced: "Advanced" };

// Who it's from: the expert's initial, or the Skillfirms mark for AI basics.
export function ProviderLine({ course, className = "" }) {
  const t = teacherOf(course);
  return (
    <p className={`flex items-center gap-1.5 text-xs text-muted-foreground ${className}`}>
      {t.kind === "expert" ? (
        <span className="flex h-5 w-5 flex-none items-center justify-center rounded bg-[#1f4189] text-[10px] font-bold text-white">{(t.name ?? "?").slice(0, 1)}</span>
      ) : (
        <span className="flex h-5 w-5 flex-none items-center justify-center rounded border border-border bg-white">
          <svg viewBox={SF_MARK_VIEWBOX} className="h-2.5 w-auto" fill="#00041d" aria-hidden="true"><path d={SF_MARK_PATH} /></svg>
        </span>
      )}
      <span className="truncate">{t.kind === "expert" ? t.name : "Skillfirms · AI-taught basics"}</span>
    </p>
  );
}

function Stars({ value }) {
  return (
    <span className="inline-flex" aria-hidden="true">
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className="relative h-3.5 w-3.5">
          <Star className="absolute inset-0 h-3.5 w-3.5 text-[#e59819]/30" fill="currentColor" strokeWidth={0} />
          <span className="absolute inset-0 overflow-hidden" style={{ width: `${Math.max(0, Math.min(1, value - n + 1)) * 100}%` }}>
            <Star className="h-3.5 w-3.5 text-[#e59819]" fill="currentColor" strokeWidth={0} />
          </span>
        </span>
      ))}
    </span>
  );
}

// Real ratings only; a course nobody has rated yet says "New".
function RatingRow({ course }) {
  if (!course.rating_count) return <span className="w-fit rounded bg-[#1f4189]/10 px-1.5 py-0.5 text-[11px] font-semibold text-[#1f4189]">New course</span>;
  const v = Number(course.rating_avg);
  return (
    <span className="flex items-center gap-1 text-xs">
      <span className="font-bold text-[#8a5a00]">{v.toFixed(1)}</span>
      <Stars value={v} />
      <span className="text-muted-foreground">({course.rating_count.toLocaleString()})</span>
    </span>
  );
}

// The course card: a big cover on top, then title, teacher, rating, length
// and price. `listOnPhone` turns it into a row on small screens (browse page).
export default function CourseCard({ course, saved, onToggleSave, progress, hiring, listOnPhone = false }) {
  const t = teacherOf(course);
  const isExpert = t.kind === "expert";
  const row = listOnPhone;
  return (
    <div className="group relative h-full min-w-0">
      <Link to={`/courses/${course.slug}`} className={`flex h-full min-w-0 ${row ? "max-sm:gap-3 sm:flex-col" : "flex-col"} rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-[#1f4189]/40`}>
        <div className={`relative overflow-hidden rounded-xl border border-black/5 ${row ? "max-sm:h-[72px] max-sm:w-[112px] max-sm:flex-none sm:aspect-[16/9]" : "aspect-[16/9]"}`}>
          <CourseCover course={course} size="card" phoneThumb={row} className="h-full w-full transition-transform duration-500 group-hover:scale-[1.04]" />
        </div>
        <div className={`flex min-w-0 flex-1 flex-col ${row ? "max-sm:pr-8 sm:pt-3" : "pt-3"}`}>
          <h3 className="line-clamp-2 text-[15px] font-bold leading-snug tracking-[-0.01em] text-[#00041d] group-hover:text-[#1f4189] dark:text-foreground">{course.title}</h3>
          <p className="mt-1 truncate text-xs text-muted-foreground">{isExpert ? t.name : "Skillfirms · AI-taught basics"}</p>
          {progress != null ? (
            <div className="mt-auto pt-3">
              <div className="h-1.5 overflow-hidden rounded-full bg-secondary"><div className="h-full rounded-full bg-[#1f4189]" style={{ width: `${Math.max(3, Math.min(100, progress))}%` }} /></div>
              <p className="mt-1.5 flex items-center justify-between text-xs">
                <span className="text-muted-foreground">{progress >= 100 ? "Completed" : `${Math.round(progress)}% complete`}</span>
                {progress >= 100 && <CheckCircle2 className="h-4 w-4 text-success" aria-hidden="true" />}
              </p>
            </div>
          ) : (
            <>
              <div className="mt-1"><RatingRow course={course} /></div>
              <p className={`mt-1 text-xs text-muted-foreground ${row ? "max-sm:hidden" : ""}`}>{[formatHours(course) + " total", `${course.lessons} lesson${course.lessons === 1 ? "" : "s"}`, LEVEL[course.level] ?? "All levels"].join(" · ")}</p>
              <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-2">
                <span className="mr-1 text-base font-bold text-[#00041d] dark:text-foreground">{isExpert ? priceLabel(course.price_cents) : "Free"}</span>
                {isExpert && <span className="rounded bg-[#e8f0ff] px-1.5 py-0.5 text-[11px] font-semibold text-[#1f4189]">Expert-taught</span>}
                {hiring?.length > 0 && <span className={`truncate rounded bg-[#fff3d6] px-1.5 py-0.5 text-[11px] font-semibold text-[#8a5a00] ${row ? "max-sm:hidden" : ""}`} title={`Hiring: ${hiring.join(", ")}`}>Hiring now</span>}
              </div>
            </>
          )}
        </div>
      </Link>
      {onToggleSave && (
        <button type="button" onClick={(e) => { e.preventDefault(); onToggleSave(course); }}
          aria-label={saved ? "Remove from saved" : "Save for later"} aria-pressed={saved}
          className={`absolute flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-[#00041d] shadow-sm ring-1 ring-black/5 transition hover:scale-105 ${row ? "right-2 top-2 max-sm:right-0 max-sm:top-0 max-sm:bg-transparent max-sm:shadow-none max-sm:ring-0" : "right-2 top-2"}`}>
          {saved ? <BookmarkCheck className="h-4 w-4 text-[#1f4189]" /> : <Bookmark className="h-4 w-4" />}
        </button>
      )}
    </div>
  );
}
