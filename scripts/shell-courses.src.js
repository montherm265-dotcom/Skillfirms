// The Courses page's built-in list: draws the first courses straight from
// the early answer boot.js asked for, before the app has loaded, in the same
// markup as components/course/CourseCard.jsx (the app then takes over with
// no visible change). Bundled and inlined by scripts/inline-shell.mjs.
import { formatHours, priceLabel, shapeCourse, sortBest, teacherOf, coverArt } from "../src/lib/catalog-core.js";

const ICONS = {"FlaskConical": "<path d=\"M14 2v6a2 2 0 0 0 .245.96l5.51 10.08A2 2 0 0 1 18 22H6a2 2 0 0 1-1.755-2.96l5.51-10.08A2 2 0 0 0 10 8V2\"></path><path d=\"M6.453 15h11.094\"></path><path d=\"M8.5 2h7\"></path>", "Cog": "<path d=\"M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z\"></path><path d=\"M12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z\"></path><path d=\"M12 2v2\"></path><path d=\"M12 22v-2\"></path><path d=\"m17 20.66-1-1.73\"></path><path d=\"M11 10.27 7 3.34\"></path><path d=\"m20.66 17-1.73-1\"></path><path d=\"m3.34 7 1.73 1\"></path><path d=\"M14 12h8\"></path><path d=\"M2 12h2\"></path><path d=\"m20.66 7-1.73 1\"></path><path d=\"m3.34 17 1.73-1\"></path><path d=\"m17 3.34-1 1.73\"></path><path d=\"m11 13.73-4 6.93\"></path>", "KanbanSquare": "<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"></rect><path d=\"M8 7v7\"></path><path d=\"M12 7v4\"></path><path d=\"M16 7v9\"></path>", "BarChart3": "<path d=\"M3 3v16a2 2 0 0 0 2 2h16\"></path><path d=\"M18 17V9\"></path><path d=\"M13 17V5\"></path><path d=\"M8 17v-3\"></path>", "BrainCircuit": "<path d=\"M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z\"></path><path d=\"M9 13a4.5 4.5 0 0 0 3-4\"></path><path d=\"M6.003 5.125A3 3 0 0 0 6.401 6.5\"></path><path d=\"M3.477 10.896a4 4 0 0 1 .585-.396\"></path><path d=\"M6 18a4 4 0 0 1-1.967-.516\"></path><path d=\"M12 13h4\"></path><path d=\"M12 18h6a2 2 0 0 1 2 2v1\"></path><path d=\"M12 8h8\"></path><path d=\"M16 8V5a2 2 0 0 1 2-2\"></path><circle cx=\"16\" cy=\"13\" r=\".5\"></circle><circle cx=\"18\" cy=\"3\" r=\".5\"></circle><circle cx=\"20\" cy=\"21\" r=\".5\"></circle><circle cx=\"20\" cy=\"8\" r=\".5\"></circle>", "Compass": "<path d=\"m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z\"></path><circle cx=\"12\" cy=\"12\" r=\"10\"></circle>", "Star": "<path d=\"M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z\"></path>"};
const LEVEL = { beginner: "Beginner", intermediate: "Intermediate", advanced: "Advanced" };
const e = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const svg = (inner, cls, sw = 2) => `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" class="lucide ${cls}">${inner}</svg>`;

function cover(c) {
  if (c.cover_url) return `<div class="relative overflow-hidden bg-secondary h-full w-full"><img src="${e(c.cover_url)}" alt="" class="absolute inset-0 h-full w-full object-cover"></div>`;
  const art = coverArt(c);
  const icon = ICONS[c.category?.icon] || ICONS.Cog;
  const short = (() => { const t = String(c.title || "").split(/:\s|,\s|\s(?:for|in)\s/i)[0].trim(); return t.length >= 4 ? t : c.title; })();
  return `<div class="relative overflow-hidden h-full w-full" style="background: ${art.background};"><svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" class="absolute inset-0 h-full w-full" aria-hidden="true">${
    art.shapes.map((s) => `<circle cx="${s.cx}" cy="${s.cy}" r="${s.r}" fill="none" stroke="white" stroke-opacity="${s.o * 1.6}" stroke-width="1.2"></circle>`).join("")}</svg><div class="absolute inset-0 bg-gradient-to-t from-black/40 via-black/0 to-transparent"></div>${
    svg(icon, "absolute left-1/2 top-1/2 h-7 w-7 -translate-x-1/2 -translate-y-1/2 text-white/90 drop-shadow sm:hidden", 1.6)
  }<div class="absolute inset-0 hidden flex-col justify-between p-3.5 sm:flex"><div><span class="rounded-full bg-black/30 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">${e(c.category?.label)}</span></div><div class="flex items-end gap-2.5"><span class="flex h-9 w-9 flex-none items-center justify-center rounded-lg bg-white/15 text-white ring-1 ring-white/25">${svg(icon, "h-[18px] w-[18px]", 1.8)}</span><p class="line-clamp-3 min-w-0 pr-6 text-[17px] font-extrabold leading-[1.1] tracking-[-0.02em] text-white">${e(short)}</p></div></div></div>`;
}

// Same markup as components/course/CourseCard.jsx with listOnPhone.
function card(c) {
  const t = teacherOf(c);
  const expert = t.kind === "expert";
  const rating = c.rating_count
    ? `<span class="flex items-center gap-1 text-xs"><span class="font-bold text-[#8a5a00]">${Number(c.rating_avg).toFixed(1)}</span>${svg(ICONS.Star, "h-3.5 w-3.5 text-[#e59819]", 0).replace('fill="none"', 'fill="currentColor"')}<span class="text-muted-foreground">(${c.rating_count.toLocaleString()})</span></span>`
    : '<span class="w-fit rounded bg-[#1f4189]/10 px-1.5 py-0.5 text-[11px] font-semibold text-[#1f4189]">New course</span>';
  const facts = [formatHours(c) + " total", `${c.lessons} lesson${c.lessons === 1 ? "" : "s"}`, LEVEL[c.level] || "All levels"].join(" · ");
  return `<div class="group relative h-full min-w-0"><a class="flex h-full min-w-0 max-sm:gap-3 sm:flex-col rounded-xl" href="/courses/${e(c.slug)}"><div class="relative overflow-hidden rounded-xl border border-black/5 max-sm:h-[72px] max-sm:w-[112px] max-sm:flex-none sm:aspect-[16/9]">${cover(c)}</div><div class="flex min-w-0 flex-1 flex-col max-sm:pr-8 sm:pt-3"><h3 class="line-clamp-2 text-[15px] font-bold leading-snug tracking-[-0.01em] text-[#00041d] group-hover:text-[#1f4189]">${e(c.title)}</h3><p class="mt-1 truncate text-xs text-muted-foreground">${e(expert ? t.name : "Skillfirms · AI-taught basics")}</p><div class="mt-1">${rating}</div><p class="mt-1 text-xs text-muted-foreground max-sm:hidden">${e(facts)}</p><div class="mt-auto flex flex-wrap items-center gap-1.5 pt-2"><span class="mr-1 text-base font-bold text-[#00041d]">${e(expert ? priceLabel(c.price_cents) : "Free")}</span>${expert ? '<span class="rounded bg-[#e8f0ff] px-1.5 py-0.5 text-[11px] font-semibold text-[#1f4189]">Expert-taught</span>' : ""}</div></div></a><a href="/auth" aria-label="Save for later" class="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-[#00041d] shadow-sm ring-1 ring-black/5 max-sm:right-0 max-sm:top-0 max-sm:bg-transparent max-sm:shadow-none max-sm:ring-0">${svg('<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"></path>', "h-4 w-4")}</a></div>`;
}

(function () {
  const w = window.__catalog;
  const list = document.getElementById("sc-list");
  const count = document.getElementById("sc-count");
  let done;
  window.__coursesShellDone = new Promise((r) => { done = r; });
  if (!w || !w.promise || !list) { done(); return; }
  setTimeout(done, 2500); // never hold the app back for long
  w.promise.then((rows) => {
    const courses = sortBest(rows.map(shapeCourse));
    if (!courses.length) { done(); return; } // the app draws the empty state
    count.textContent = `${courses.length} result${courses.length === 1 ? "" : "s"}`;
    list.innerHTML = courses.slice(0, 12).map(card).join("");
    requestAnimationFrame(() => done());
  }, () => done());
})();
