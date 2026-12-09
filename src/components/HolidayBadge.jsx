import { Apple, Calculator, ClipboardCheck, Cog, Cpu, HardHat, HeartHandshake, HeartPulse, Scale, Smile, Stethoscope } from "lucide-react";

const ICONS = { Apple, Calculator, ClipboardCheck, Cog, Cpu, HardHat, HeartHandshake, HeartPulse, Scale, Smile, Stethoscope };

// The placeholder "doodle": a small round badge tucked onto the corner of
// the logo mark, in the celebration's colour, until custom artwork exists.
// It glows in that colour, sends out a soft pulse and catches a glint of
// light now and then (index.css, "Holiday logo shine"). Still under reduced motion.
export default function HolidayBadge({ holiday, size = 20 }) {
  const Icon = ICONS[holiday.icon] ?? Cog;
  const d = Math.max(14, Math.round(size * 0.7));
  return (
    <span aria-hidden className="holiday-badge absolute grid place-items-center rounded-full ring-2 ring-background"
      style={{ width: d, height: d, right: -d * 0.42, bottom: -d * 0.32, background: holiday.color, "--hc": holiday.color }}>
      <span className="holiday-glint absolute inset-0 overflow-hidden rounded-full"><span /></span>
      <Icon className="relative text-white" style={{ width: d * 0.6, height: d * 0.6 }} strokeWidth={2.4} />
    </span>
  );
}

// A four-point sparkle.
const Star = ({ s, style }) => (
  <svg viewBox="0 0 24 24" width={s} height={s} style={style} className="holiday-twinkle absolute" aria-hidden="true">
    <path d="M12 0C12.9 7.6 16.4 11.1 24 12 16.4 12.9 12.9 16.4 12 24 11.1 16.4 7.6 12.9 0 12 7.6 11.1 11.1 7.6 12 0Z" fill="currentColor" />
  </svg>
);

// The shine on a celebration day: a band of light that sweeps across the
// mark itself (masked to its shape) and a few sparkles that twinkle around
// it. `mask` is the mark's image (an SVG url or data URI).
export function HolidayShine({ holiday, mask, size = 20 }) {
  const s = Math.max(5, Math.round(size * 0.32));
  return (
    <span aria-hidden className="pointer-events-none absolute inset-0" style={{ "--hc": holiday.color }}>
      {mask && (
        <span className="holiday-sweep absolute inset-0"
          style={{ WebkitMaskImage: `url("${mask}")`, maskImage: `url("${mask}")`, WebkitMaskSize: "contain", maskSize: "contain", WebkitMaskRepeat: "no-repeat", maskRepeat: "no-repeat", WebkitMaskPosition: "center", maskPosition: "center" }} />
      )}
      <span className="absolute inset-0" style={{ color: holiday.color }}>
        <Star s={s} style={{ left: -s * 0.9, top: -s * 0.7, animationDelay: "0.9s" }} />
        <Star s={s * 0.7} style={{ right: -s * 0.6, top: -s * 0.9, animationDelay: "2.1s" }} />
        <Star s={s * 0.6} style={{ left: -s * 0.4, bottom: -s * 0.8, animationDelay: "3.3s" }} />
      </span>
    </span>
  );
}
