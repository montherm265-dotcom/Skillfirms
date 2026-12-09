import { Suspense, lazy, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { BookOpen, Crosshair, GraduationCap, Menu, Search, Tag, X } from "lucide-react";
import { motion } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import { HeaderLogo, useLogoLabel } from "@/components/Logo";
import AppSwitcher from "@/components/AppSwitcher";
import { openCrossApp } from "@/lib/crossApp";
import { TALFIRMS_URL } from "@/lib/externalLinks";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

const navLinkClass = ({ isActive }) =>
  `rounded-lg px-3 py-2 text-sm font-medium ${isActive ? "bg-secondary text-foreground" : "text-muted-foreground hover:text-foreground"}`;

const SiteFooter = lazy(() => import("@/components/SiteFooter"));

export default function Layout() {
  const { user, profile, expertId, signOut } = useAuth();
  const navigate = useNavigate();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [q, setQ] = useState("");
  const [acctOpen, setAcctOpen] = useState(false);
  const location = useLocation();
  const logoLabel = useLogoLabel();
  const onHome = location.pathname === "/";

  function search(e) {
    e.preventDefault();
    setMobileNavOpen(false);
    navigate(q.trim() ? `/courses?q=${encodeURIComponent(q.trim())}` : "/courses");
  }

  async function handleSignOut() {
    setMobileNavOpen(false);
    await signOut();
    navigate("/");
  }

  const links = [
    { to: "/courses", label: "Courses", icon: BookOpen },
    { to: "/targets", label: "Target jobs", icon: Crosshair },
    ...(user ? [{ to: "/my-learning", label: "My learning", icon: GraduationCap }] : []),
    { to: "/pro", label: "Pricing", icon: Tag },
  ];
  const accountLinks = [
    { to: "/dashboard", label: "My goal & path" },
    { to: "/passport", label: "Skill progress" },
    { to: "/credentials", label: "Certificates" },
    { to: "/team", label: "Team training" },
    ...(expertId ? [{ to: "/teach", label: "Teach: my courses" }] : []),
    { to: "/settings", label: "Settings" },
  ];
  const initial = (profile?.display_name || user?.email || "?").slice(0, 1).toUpperCase();

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:rounded-full focus:bg-[#00041d] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white">Skip to content</a>
      <header className="sticky top-0 z-40 border-b border-border/70 bg-card/90 backdrop-blur-xl backdrop-saturate-150">
        <div className="mx-auto flex h-16 max-w-8xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" aria-label={logoLabel} className="group/logo relative flex items-center gap-2.5">
            <HeaderLogo />
            <span className="font-display text-lg font-semibold tracking-tight">Skillfirms</span>
          </Link>
          {!onHome && (
            <form onSubmit={search} className="mx-4 hidden max-w-xs flex-1 items-center gap-2 rounded-full border border-border bg-secondary/50 px-3.5 py-1.5 focus-within:bg-background focus-within:ring-2 focus-within:ring-ring/20 xl:flex">
              <Search className="h-4 w-4 flex-none text-muted-foreground" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search courses" aria-label="Search courses" className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground" />
            </form>
          )}
          <nav aria-label="Main" className="hidden items-stretch gap-0.5 self-stretch lg:flex">
            {links.map((l) => {
              const isActive = location.pathname === l.to || location.pathname.startsWith(`${l.to}/`);
              return (
                <Link key={l.to} to={l.to} aria-current={isActive ? "page" : undefined} className={`relative flex min-w-[4.5rem] flex-col items-center justify-center gap-0.5 px-2 text-[11px] font-medium transition-colors duration-200 ${isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground"}`}>
                  {/* One shared underline that glides to whichever tab is active. */}
                  {isActive && <motion.span layoutId="sf-nav-active" className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-foreground" transition={{ type: "spring", stiffness: 500, damping: 40 }} />}
                  <l.icon className="relative h-5 w-5" strokeWidth={isActive ? 2.2 : 1.8} aria-hidden="true" />
                  <span className="relative leading-none">{l.label}</span>
                </Link>
              );
            })}
          </nav>
          <div className="hidden items-center gap-2 lg:flex">
            {/* Skillfirms ⇄ Talfirms, one account (signed in on both). */}
            <AppSwitcher here="skillfirms" otherUrl={TALFIRMS_URL} signedIn={!!user} />
            {user ? (
              <>
                <Popover open={acctOpen} onOpenChange={setAcctOpen}>
                  <PopoverTrigger aria-label="Account menu" className="rounded-full outline-none ring-offset-2 focus-visible:ring-2 focus-visible:ring-ring">
                    <Avatar className="h-9 w-9">
                      <AvatarFallback className="bg-primary text-sm font-semibold text-primary-foreground">{initial}</AvatarFallback>
                    </Avatar>
                  </PopoverTrigger>
                  <PopoverContent align="end" className="w-60 rounded-xl p-1.5">
                    <div className="px-3 py-2">
                      <p className="truncate text-sm font-semibold">{profile?.display_name || "Your account"}</p>
                      <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                    </div>
                    <div className="my-1 h-px bg-border" />
                    {accountLinks.map((l) => <Link key={l.to} to={l.to} onClick={() => setAcctOpen(false)} className="block rounded-lg px-3 py-2 text-sm hover:bg-secondary">{l.label}</Link>)}
                    <div className="my-1 h-px bg-border" />
                    <button type="button" onClick={() => { setAcctOpen(false); handleSignOut(); }} className="block w-full rounded-lg px-3 py-2 text-left text-sm text-muted-foreground hover:bg-secondary hover:text-foreground">Sign out</button>
                  </PopoverContent>
                </Popover>
              </>
            ) : (
              <>
                <Link to="/auth"><Button variant="ghost" size="sm">Sign in</Button></Link>
                <Link to="/auth?mode=signup"><Button size="sm">Join free</Button></Link>
              </>
            )}
          </div>
          <div className="ml-auto mr-1 lg:hidden"><AppSwitcher here="skillfirms" otherUrl={TALFIRMS_URL} signedIn={!!user} /></div>
          <button
            type="button"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-foreground lg:hidden"
            onClick={() => setMobileNavOpen((o) => !o)}
            aria-label={mobileNavOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileNavOpen}
          >
            {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileNavOpen && (
          <div className="flex flex-col gap-1 border-t border-border px-4 py-3 lg:hidden">
            <form onSubmit={search} className="mb-2 flex items-center gap-2 rounded-full border border-border px-3.5 py-2">
              <Search className="h-4 w-4 flex-none text-muted-foreground" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search courses" aria-label="Search courses" className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
            </form>
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} className={navLinkClass} onClick={() => setMobileNavOpen(false)}>{l.label}</NavLink>
            ))}
            {user ? (
              <>
                {accountLinks.map((l) => <NavLink key={l.to} to={l.to} className={navLinkClass} onClick={() => setMobileNavOpen(false)}>{l.label}</NavLink>)}
                <button type="button" className="rounded-lg px-3 py-2 text-left text-sm font-medium text-muted-foreground hover:text-foreground" onClick={() => { setMobileNavOpen(false); openCrossApp(TALFIRMS_URL, "/matches"); }}>Talfirms jobs ↗</button>
                <button type="button" className="rounded-lg px-3 py-2 text-left text-sm font-medium text-muted-foreground hover:text-foreground" onClick={handleSignOut}>
                  Sign out
                </button>
              </>
            ) : (
              <>
                <NavLink to="/auth" className={navLinkClass} onClick={() => setMobileNavOpen(false)}>Sign in</NavLink>
                <NavLink to="/auth?mode=signup" className={navLinkClass} onClick={() => setMobileNavOpen(false)}>Join free</NavLink>
              </>
            )}
          </div>
        )}
      </header>
      {/* min-h keeps the footer below the fold while a page loads, so it can't jump (CLS). */}
      <main id="main" tabIndex={-1} className="min-h-[100svh] flex-1 outline-none">
        <Outlet />
      </main>
      <Suspense fallback={null}><SiteFooter /></Suspense>
    </div>
  );
}
