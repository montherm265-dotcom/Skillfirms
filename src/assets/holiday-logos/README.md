# Holiday logos: drop custom artwork here

The site logo celebrates U.S. worker and profession appreciation days.
The dates and wording live in `src/config/holidayLogos.js`. Until a file
exists here, each day shows the normal SF mark with a small coloured badge.

## Adding artwork

Name the file after the holiday's id and put it in this folder. It's
picked up automatically at build time, with no code change.

| Holiday | File |
| --- | --- |
| Engineers Week | `engineers-week.svg` |
| Employee Appreciation Day | `employee-appreciation-day.svg` |
| National Dentist's Day | `dentists-day.svg` |
| National Doctors' Day | `doctors-day.svg` |
| Administrative Professionals Day | `administrative-professionals-day.svg` |
| Law Day | `law-day.svg` |
| Teacher Appreciation Week | `teacher-appreciation-week.svg` |
| National Nurses Week | `nurses-week.svg` |
| Labor Day | `labor-day.svg` |
| IT Professionals Day | `it-professionals-day.svg` |
| National Accounting Day | `accounting-day.svg` |

- **Dark mode (optional):** add `<id>-dark.svg`, e.g. `doctors-day-dark.svg`.
  Without it, the one file is used on both backgrounds.
- **Format:** SVG preferred. `.png` or `.webp` also work (export at least 128×128).
- **Canvas:** square, with the artwork filling it like `../tf-mark-black.svg`.
  It replaces the mark only; the word "Skillfirms" stays next to it.
- **Size:** it's shown at about 22–26 px in the header, so keep it simple and
  readable at that size.

## Checking it

- All logos, light and dark, with their next dates: `/brand/holiday-logos`
- One logo in the real header: `/?holiday=doctors-day`
- Pretend it's a certain date: `/?holiday=2026-09-07`
- Back to today: `/?holiday=off`

A preview stays on while you browse in that tab.
