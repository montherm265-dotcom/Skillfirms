import { describe, expect, it } from "vitest";
import { activeHolidays, holidayById, resolveHolidays, HOLIDAYS } from "./holidayLogos";

const on = (y, m, d) => activeHolidays(new Date(y, m - 1, d)).map((h) => h.id);
const span = (id, y) => {
  const { start, end } = holidayById(id).span(y);
  const f = (d) => `${d.getMonth() + 1}/${d.getDate()}`;
  return start.getTime() === end.getTime() ? f(start) : `${f(start)}-${f(end)}`;
};

describe("holiday logo dates (checked against published U.S. dates)", () => {
  it("moving dates land on the right day", () => {
    expect(span("labor-day", 2025)).toBe("9/1");
    expect(span("labor-day", 2026)).toBe("9/7");
    expect(span("it-professionals-day", 2026)).toBe("9/15");
    expect(span("employee-appreciation-day", 2025)).toBe("3/7");
    expect(span("employee-appreciation-day", 2026)).toBe("3/6");
    expect(span("administrative-professionals-day", 2024)).toBe("4/24");
    expect(span("administrative-professionals-day", 2025)).toBe("4/23");
    expect(span("administrative-professionals-day", 2026)).toBe("4/22");
    expect(span("engineers-week", 2025)).toBe("2/16-2/22");
    expect(span("engineers-week", 2026)).toBe("2/22-2/28");
    expect(span("teacher-appreciation-week", 2025)).toBe("5/5-5/9");
    expect(span("teacher-appreciation-week", 2026)).toBe("5/4-5/8");
  });

  it("fixed dates and ranges", () => {
    expect(on(2026, 3, 30)).toEqual(["doctors-day"]);
    expect(on(2026, 5, 1)).toEqual(["law-day"]);
    expect(on(2026, 11, 10)).toEqual(["accounting-day"]);
    expect(on(2026, 5, 12)).toEqual(["nurses-week"]);
    expect(on(2026, 5, 13)).toEqual([]);
  });

  it("a single day comes before a week it falls in", () => {
    // 6 Mar 2026 is both Dentist's Day and the 1st Friday of March.
    expect(on(2026, 3, 6)).toEqual(["employee-appreciation-day", "dentists-day"]);
    // Nurses Week and Teacher Appreciation Week overlap; the shorter wins.
    expect(on(2026, 5, 6)[0]).toBe("teacher-appreciation-week");
  });

  it("normal days have no logo", () => {
    expect(on(2026, 12, 9)).toEqual([]);
    expect(on(2026, 7, 15)).toEqual([]);
  });

  it("preview override by id or by date", () => {
    expect(resolveHolidays("doctors-day").map((h) => h.id)).toEqual(["doctors-day"]);
    expect(resolveHolidays("2026-09-07").map((h) => h.id)).toEqual(["labor-day"]);
    expect(resolveHolidays("nope", new Date(2026, 6, 15))).toEqual([]);
  });

  it("every holiday has what the logo needs", () => {
    for (const h of HOLIDAYS) expect(h.name && h.label && h.thanks && h.icon && h.color).toBeTruthy();
  });
});
