// Holiday logos: on U.S. worker and profession appreciation days the header
// logo gets a small themed badge (or the designer's own artwork, see
// src/assets/holiday-logos/README.md) and a thank-you line on hover.
//
// Each rule answers "is this celebration on?" for a local calendar date, so
// moving dates (1st Monday of September…) work every year with no upkeep.
// Text is written out in full so the translation pipeline picks it up.

// ── Date helpers (local time, months 0-based like Date) ─────────────────────
const SUN = 0, MON = 1, TUE = 2, WED = 3, FRI = 5, SAT = 6;

const ymd = (y, m, d) => new Date(y, m, d);
const addDays = (date, n) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + n);
const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

// The nth weekday of a month: nthWeekday(2026, 8, MON, 1) → 1st Monday of September.
export function nthWeekday(year, month, weekday, n) {
  const first = ymd(year, month, 1);
  const offset = (weekday - first.getDay() + 7) % 7;
  return ymd(year, month, 1 + offset + (n - 1) * 7);
}

// The last Sunday–Saturday week that sits wholly inside the month.
export function lastFullWeek(year, month) {
  const last = ymd(year, month + 1, 0);
  const sat = addDays(last, -((last.getDay() - SAT + 7) % 7));
  return { start: addDays(sat, -6), end: sat };
}

// The Sunday–Saturday week that contains a date.
export function weekContaining(date) {
  const start = addDays(date, -date.getDay());
  return { start, end: addDays(start, 6) };
}

const within = (date, { start, end }) => {
  const t = startOfDay(date).getTime();
  return t >= start.getTime() && t <= end.getTime();
};

// Rule builders. Each returns { when(date) → { start, end } for that year }.
const fixed = (month, day) => (y) => ({ start: ymd(y, month, day), end: ymd(y, month, day) });
const fixedRange = (month, from, to) => (y) => ({ start: ymd(y, month, from), end: ymd(y, month, to) });
const nth = (month, weekday, n) => (y) => { const d = nthWeekday(y, month, weekday, n); return { start: d, end: d }; };

// ── The schedule ────────────────────────────────────────────────────────────
// id:       used in ?holiday=<id> and as the artwork file name
// span:     (year) → { start, end } dates, inclusive
// icon:     lucide icon name for the placeholder badge
// color:    badge colour (kept deep and quiet to sit beside the navy mark)
// name / label / thanks: what people see and hear
export const HOLIDAYS = [
  {
    id: "engineers-week", span: (y) => weekContaining(ymd(y, 1, 22)),
    icon: "Cog", color: "#1f4189",
    name: "Engineers Week",
    label: "Celebrating Engineers Week",
    thanks: "Thank you to the engineers who build the world we work in.",
  },
  {
    id: "employee-appreciation-day", span: nth(2, FRI, 1),
    icon: "HeartHandshake", color: "#b8913a",
    name: "Employee Appreciation Day",
    label: "Celebrating Employee Appreciation Day",
    thanks: "Thank you to everyone who shows up and does the work.",
  },
  {
    id: "dentists-day", span: fixed(2, 6),
    icon: "Smile", color: "#0e7c86",
    name: "National Dentist's Day",
    label: "Celebrating National Dentist's Day",
    thanks: "Thank you to every dentist keeping us smiling.",
  },
  {
    id: "doctors-day", span: fixed(2, 30),
    icon: "Stethoscope", color: "#1d6f8f",
    name: "National Doctors' Day",
    label: "Celebrating National Doctors' Day",
    thanks: "Thank you to every doctor who cares for us.",
  },
  {
    id: "administrative-professionals-day",
    span: (y) => { const w = lastFullWeek(y, 3); const d = addDays(w.start, WED - SUN); return { start: d, end: d }; },
    icon: "ClipboardCheck", color: "#6d4fa3",
    name: "Administrative Professionals Day",
    label: "Celebrating Administrative Professionals Day",
    thanks: "Thank you to the people who keep every office running.",
  },
  {
    id: "law-day", span: fixed(4, 1),
    icon: "Scale", color: "#7a5c2e",
    name: "Law Day",
    label: "Celebrating Law Day",
    thanks: "Thank you to everyone who upholds the rule of law.",
  },
  {
    // First full Monday–Friday school week of May.
    id: "teacher-appreciation-week",
    span: (y) => { const mon = nthWeekday(y, 4, MON, 1); return { start: mon, end: addDays(mon, 4) }; },
    icon: "Apple", color: "#b4442f",
    name: "Teacher Appreciation Week",
    label: "Celebrating Teacher Appreciation Week",
    thanks: "Thank you to the teachers who taught us everything else.",
  },
  {
    id: "nurses-week", span: fixedRange(4, 6, 12),
    icon: "HeartPulse", color: "#2f7d5b",
    name: "National Nurses Week",
    label: "Celebrating National Nurses Week",
    thanks: "Thank you to every nurse, on every shift.",
  },
  {
    id: "labor-day", span: nth(8, MON, 1),
    icon: "HardHat", color: "#3b5b8c",
    name: "Labor Day",
    label: "Celebrating Labor Day",
    thanks: "Thank you to every worker who built this country.",
  },
  {
    id: "it-professionals-day", span: nth(8, TUE, 3),
    icon: "Cpu", color: "#2d5fd3",
    name: "IT Professionals Day",
    label: "Celebrating IT Professionals Day",
    thanks: "Thank you to the people who keep everything online.",
  },
  {
    id: "accounting-day", span: fixed(10, 10),
    icon: "Calculator", color: "#3d6b4f",
    name: "National Accounting Day",
    label: "Celebrating National Accounting Day",
    thanks: "Thank you to the accountants who make the numbers add up.",
  },
];

const BY_ID = new Map(HOLIDAYS.map((h) => [h.id, h]));
export const holidayById = (id) => BY_ID.get(id) ?? null;

// Dates for a given year, e.g. for the preview page.
export function holidayDates(holiday, year) {
  return holiday.span(year);
}

// Everything on today, shortest first, so a single day wins over a week it
// falls in; ties keep the order above. When two are on (6 March 2026 is both
// Employee Appreciation Day and Dentist's Day) the logo shows the first and
// the tooltip thanks both.
export function activeHolidays(date = new Date()) {
  const y = date.getFullYear();
  return HOLIDAYS
    .map((h, i) => ({ h, i, span: h.span(y) }))
    .filter(({ span }) => within(date, span))
    .sort((a, b) => (a.span.end - a.span.start) - (b.span.end - b.span.start) || a.i - b.i)
    .map(({ h }) => h);
}

// ── Preview override ────────────────────────────────────────────────────────
// ?holiday=doctors-day   show that logo (kept for this tab while you browse)
// ?holiday=2026-03-30    pretend it's that date (tests the date rules)
// ?holiday=off           back to the real date
// Purely cosmetic, so it's allowed on the live site too: handy for a
// designer checking their artwork in place.
const KEY = "sf_holiday_preview";

export function readPreview(search = typeof window !== "undefined" ? window.location.search : "") {
  let value = null;
  try {
    value = new URLSearchParams(search).get("holiday");
    if (value === "off" || value === "") { sessionStorage.removeItem(KEY); return null; }
    if (value) sessionStorage.setItem(KEY, value);
    else value = sessionStorage.getItem(KEY);
  } catch { /* storage blocked: the URL still works for this page */ }
  return value;
}

export function resolveHolidays(preview, now = new Date()) {
  if (preview && BY_ID.has(preview)) return [BY_ID.get(preview)];
  const m = preview && /^(\d{4})-(\d{2})-(\d{2})$/.exec(preview);
  if (m) return activeHolidays(ymd(+m[1], +m[2] - 1, +m[3]));
  return activeHolidays(now);
}

// Milliseconds until local midnight, so an open tab switches over by itself.
export const msUntilMidnight = (now = new Date()) => addDays(startOfDay(now), 1).getTime() - now.getTime() + 1000;
