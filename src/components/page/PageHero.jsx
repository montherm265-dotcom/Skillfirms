import { motion } from "framer-motion";

const ease = [0.22, 1, 0.36, 1];

// The shared top of every main page: plain deep navy, a gold hairline at the
// bottom and a big headline (as on Talfirms). `accent` is the part of the
// title in soft gold. `chips` are small [Icon, text] facts.
export default function PageHero({ eyebrow, icon: Icon, title, accent, sub, chips, children, aside, center = false }) {
  return (
    <section className="relative isolate overflow-hidden bg-[#050b24] text-white">
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-px bg-gradient-to-r from-transparent via-[#e2c992]/40 to-transparent" />

      <div className={`mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-14 lg:px-8 ${aside ? "lg:grid-cols-[1.3fr_1fr]" : ""} ${center ? "text-center" : ""}`}>
        <div className="min-w-0">
          {eyebrow && (
            <motion.p initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease }}
              className={`inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#e2c992] ${center ? "mx-auto" : ""}`}>
              {Icon && <Icon className="h-3.5 w-3.5" />}{eyebrow}
            </motion.p>
          )}
          <motion.h1 initial={{ opacity: 0, y: 24, filter: "blur(8px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 0.8, delay: 0.05, ease }}
            className={`mt-4 text-[2.1rem] font-semibold leading-[1.05] tracking-[-0.03em] sm:text-5xl ${center ? "mx-auto max-w-3xl" : "max-w-3xl"}`}>
            {title}{accent && <> <span className="text-[#e2c992]">{accent}</span></>}
          </motion.h1>
          {sub && (
            <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.2, ease }}
              className={`mt-4 max-w-2xl text-base leading-relaxed text-white/65 ${center ? "mx-auto" : ""}`}>{sub}</motion.p>
          )}
          {chips?.length > 0 && (
            <motion.ul initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, delay: 0.35 }} className={`mt-7 flex flex-wrap gap-2 text-sm ${center ? "justify-center" : ""}`}>
              {chips.map(([C, t]) => (
                <li key={t} className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.05] px-3 py-1.5 text-white/80">{C && <C className="h-4 w-4 text-[#e2c992]" />}{t}</li>
              ))}
            </motion.ul>
          )}
          {children && <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.4, ease }} className="mt-8">{children}</motion.div>}
        </div>
        {aside && <motion.div initial={{ opacity: 0, y: 30, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.9, delay: 0.3, ease }} className="hidden lg:block">{aside}</motion.div>}
      </div>
    </section>
  );
}

// A glass card for hero asides on navy.
export function HeroGlass({ children, className = "" }) {
  return <div className={`rounded-3xl border border-white/10 bg-white/[0.06] p-5 text-left text-white shadow-[0_40px_80px_-40px_rgba(0,0,0,0.8)] backdrop-blur-xl ${className}`}>{children}</div>;
}
