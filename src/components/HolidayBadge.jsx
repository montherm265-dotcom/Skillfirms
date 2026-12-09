import { Apple, Calculator, ClipboardCheck, Cog, Cpu, HardHat, HeartHandshake, HeartPulse, Scale, Smile, Stethoscope } from "lucide-react";

const ICONS = { Apple, Calculator, ClipboardCheck, Cog, Cpu, HardHat, HeartHandshake, HeartPulse, Scale, Smile, Stethoscope };

// The placeholder "doodle": a small round badge tucked onto the corner of
// the logo mark, in the celebration's colour, until custom artwork exists.
export default function HolidayBadge({ holiday, size = 20 }) {
  const Icon = ICONS[holiday.icon] ?? Cog;
  const d = Math.max(14, Math.round(size * 0.7));
  return (
    <span aria-hidden className="holiday-badge absolute grid place-items-center rounded-full ring-2 ring-background"
      style={{ width: d, height: d, right: -d * 0.42, bottom: -d * 0.32, background: holiday.color }}>
      <Icon className="text-white" style={{ width: d * 0.6, height: d * 0.6 }} strokeWidth={2.4} />
    </span>
  );
}
