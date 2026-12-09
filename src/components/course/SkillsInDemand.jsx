import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { supabase } from "@/lib/supabaseClient";
import { crossAppClick } from "@/lib/crossApp";
import { TALFIRMS_URL } from "@/lib/externalLinks";

// What employers ask for right now, straight from live Talfirms job posts
// (job_landing_pages, refreshed by cron). Shown while the course catalogue
// is still small, so the page answers "what should I learn?" with real data.

const fmt = (n) => Number(n || 0).toLocaleString();

export default function SkillsInDemand({ className = "", limit = 6 }) {
  const [fields, setFields] = useState(null);

  useEffect(() => {
    let live = true;
    supabase.from("job_landing_pages").select("slug, label, jobs, stats, updated_at")
      .eq("kind", "field").gt("jobs", 0).order("jobs", { ascending: false }).limit(limit)
      .then(({ data }) => { if (live) setFields(data ?? []); }, () => live && setFields([]));
    return () => { live = false; };
  }, [limit]);

  if (!fields?.length) return null;

  return (
    <section className={className} aria-labelledby="sid-title">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[hsl(var(--gold))]">Live from Talfirms</p>
          <h2 id="sid-title" className="mt-1 text-3xl">What employers are asking for</h2>
          <p className="mt-1.5 max-w-2xl text-muted-foreground">The skills named most in open jobs on Talfirms right now. Learn these and they show on your Talfirms profile.</p>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {fields.map((f) => {
          const st = f.stats || {};
          const skills = (st.skills || []).slice(0, 5);
          const cos = (st.top_companies || []).filter((c) => c.logo_url).slice(0, 4);
          const href = `${TALFIRMS_URL}/jobs/${f.slug}`;
          return (
            <a key={f.slug} href={href} onClick={crossAppClick(TALFIRMS_URL, `/jobs/${f.slug}`)}
              className="group flex flex-col rounded-[1.25rem] border border-border/80 bg-card p-5 transition-colors hover:border-foreground/20">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-semibold tracking-tight">{f.label}</h3>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    {fmt(f.jobs)} open jobs{st.new_7d > 0 && <> · <span className="text-foreground">{fmt(st.new_7d)} new this week</span></>}
                  </p>
                </div>
                <ArrowUpRight className="mt-1 h-4 w-4 flex-none text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
              </div>
              <ul className="mt-4 space-y-2" aria-label={`Top skills in ${f.label}`}>
                {skills.map((s) => (
                  <li key={s.label} className="flex items-center gap-3 text-sm">
                    <span className="min-w-0 flex-1 truncate">{s.label}</span>
                    <span className="h-1 w-16 flex-none overflow-hidden rounded-full bg-secondary">
                      <span className="block h-full rounded-full bg-foreground/70" style={{ width: `${Math.max(8, Math.round((s.jobs / (skills[0]?.jobs || 1)) * 100))}%` }} />
                    </span>
                    <span className="w-14 flex-none text-right text-xs tabular-nums text-muted-foreground">{fmt(s.jobs)} jobs</span>
                  </li>
                ))}
              </ul>
              {cos.length > 0 && (
                <div className="mt-auto flex items-center gap-2 border-t border-border/70 pt-4 [margin-top:1.25rem]">
                  <span className="flex -space-x-1.5">
                    {cos.map((c) => (
                      <img key={c.slug} src={c.logo_url} alt="" loading="lazy" className="h-6 w-6 rounded-md border border-border bg-white object-contain p-0.5" />
                    ))}
                  </span>
                  <span className="truncate text-xs text-muted-foreground">{cos.map((c) => c.name).slice(0, 2).join(", ")}{st.companies > 2 ? ` and ${fmt(st.companies - 2)} more hiring` : " hiring"}</span>
                </div>
              )}
            </a>
          );
        })}
      </div>
    </section>
  );
}
