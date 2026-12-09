import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Check, LayoutGrid } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { supabase } from "@/lib/supabaseClient";
import { openCrossApp, prewarmCrossApp } from "@/lib/crossApp";
import { SF_MARK_PATH, SF_MARK_VIEWBOX } from "@/components/brand/sfMark";
import tfMarkBlack from "@/assets/tf-mark-black.svg";
import tfMarkWhite from "@/assets/tf-mark-white.svg";

// The app switcher: Talfirms (jobs) and Skillfirms (learning) are one account.
// Same file in both repos; `here` says which app this is, `otherUrl` where
// the sister app lives. Status lines are live numbers from ecosystem_status()
// (migration 0372) and stay generic when there's nothing real to say.

const fmt = (n) => Number(n || 0).toLocaleString();

function TfTile() {
  return (
    <span className="flex h-11 w-11 flex-none items-center justify-center rounded-[0.9rem] bg-[#0b1020] shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] dark:bg-white">
      <img src={tfMarkWhite} alt="" className="h-5 w-5 object-contain dark:hidden" />
      <img src={tfMarkBlack} alt="" className="hidden h-5 w-5 object-contain dark:block" />
    </span>
  );
}

function SfTile() {
  return (
    <span className="flex h-11 w-11 flex-none items-center justify-center rounded-[0.9rem] bg-gradient-to-br from-[#c9a24a] to-[#9c7a2c] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25)]">
      <svg viewBox={SF_MARK_VIEWBOX} className="h-4 w-auto" fill="currentColor" aria-hidden="true"><path d={SF_MARK_PATH} /></svg>
    </span>
  );
}

let cache = null;

export default function AppSwitcher({ here, otherUrl, signedIn }) {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState(cache);

  useEffect(() => {
    if (!open) return;
    if (signedIn) prewarmCrossApp(otherUrl);
    let live = true;
    supabase.rpc("ecosystem_status").then(({ data }) => {
      if (live && data) { cache = data; setStatus(data); }
    }, () => {});
    return () => { live = false; };
  }, [open, signedIn, otherUrl]);

  const cont = status?.continue_course;
  const apps = [
    {
      id: "talfirms",
      name: "Talfirms",
      what: "Jobs",
      tile: <TfTile />,
      line: status?.new_jobs_week > 0 ? `${fmt(status.new_jobs_week)} new jobs this week` : "Find work and get hired",
      path: "/discover",
    },
    {
      id: "skillfirms",
      name: "Skillfirms",
      what: "Learning",
      tile: <SfTile />,
      line: cont ? `Continue: ${cont.title} · ${cont.progress}%` : status?.courses > 0 ? `${fmt(status.courses)} courses` : "Learn the skills jobs ask for",
      path: cont ? `/courses/${cont.slug}` : signedIn ? "/dashboard" : "/",
    },
  ];

  function go(app) {
    setOpen(false);
    // Same tab: it should feel like switching apps, not opening a website.
    openCrossApp(otherUrl, app.path, { newTab: false });
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger aria-label="Switch app" className="flex h-9 w-9 items-center justify-center rounded-xl text-muted-foreground outline-none transition-colors hover:bg-secondary hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring data-[state=open]:bg-secondary data-[state=open]:text-foreground">
        <LayoutGrid className="h-[18px] w-[18px]" strokeWidth={1.9} />
      </PopoverTrigger>
      <PopoverContent align="end" sideOffset={10} className="w-80 rounded-2xl p-2">
        <p className="px-2.5 pb-1.5 pt-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">Your apps</p>
        {apps.map((app) => {
          const isHere = app.id === here;
          const body = (
            <>
              {app.tile}
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-foreground">
                  {app.name}
                  <span className="font-normal text-muted-foreground">· {app.what}</span>
                </span>
                <span className="mt-0.5 block truncate text-xs text-muted-foreground">{app.line}</span>
              </span>
              {isHere
                ? <Check className="h-4 w-4 flex-none text-[hsl(var(--gold))]" aria-label="You're here" />
                : <ArrowUpRight className="h-4 w-4 flex-none text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />}
            </>
          );
          const cls = "group flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-left transition-colors hover:bg-secondary";
          return isHere
            ? <Link key={app.id} to="/" onClick={() => setOpen(false)} className={cls}>{body}</Link>
            : <button key={app.id} type="button" onClick={() => go(app)} className={cls}>{body}</button>;
        })}
        <p className="mt-1 border-t border-border px-2.5 pb-1 pt-2.5 text-xs text-muted-foreground">
          {signedIn ? "One account. You stay signed in on both." : "One free account works on both."}
        </p>
      </PopoverContent>
    </Popover>
  );
}
