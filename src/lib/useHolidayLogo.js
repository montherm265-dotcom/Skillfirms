import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { msUntilMidnight, readPreview, resolveHolidays } from "@/config/holidayLogos";

// Designer artwork, picked up automatically: drop doctors-day.svg (and,
// optionally, doctors-day-dark.svg) into src/assets/holiday-logos/.
const ART = import.meta.glob("../assets/holiday-logos/*.{svg,png,webp}", { eager: true, import: "default" });
const art = {};
for (const [path, url] of Object.entries(ART)) {
  const file = path.split("/").pop().replace(/\.(svg|png|webp)$/, "");
  const dark = file.endsWith("-dark");
  const id = dark ? file.slice(0, -5) : file;
  art[id] = { ...art[id], [dark ? "dark" : "light"]: url };
}

// Today's celebrations (or the previewed one), re-checked when the URL
// changes and at midnight so a tab left open switches over by itself.
export function useHolidayLogo() {
  const { search } = useLocation();
  const [day, setDay] = useState(() => new Date().toDateString());
  useEffect(() => {
    const id = setTimeout(() => setDay(new Date().toDateString()), msUntilMidnight());
    return () => clearTimeout(id);
  }, [day]);
  return useMemo(() => {
    const list = resolveHolidays(readPreview(search));
    const holiday = list[0] ?? null;
    return { holiday, all: list, artwork: holiday ? art[holiday.id] ?? null : null };
  }, [search, day]);
}

export const holidayArtwork = (id) => art[id] ?? null;
