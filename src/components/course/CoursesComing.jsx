import { Link } from "react-router-dom";
import { ArrowRight, FileStack, GraduationCap, ListChecks, Video } from "lucide-react";

// Shown while the catalog is empty: Skillfirms starts with expert-taught
// courses only. Honest about it, and a clear way in for tutors.
export default function CoursesComing({ className = "" }) {
  return (
    <section className={`relative overflow-hidden rounded-3xl bg-[#050b24] p-6 text-white sm:p-10 ${className}`}>
      <div aria-hidden className="pointer-events-none absolute -right-24 -top-28 h-96 w-96 rounded-full blur-3xl" style={{ background: "radial-gradient(circle, rgba(59,108,230,0.5), transparent 65%)" }} />
      <div className="relative grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9db7ff]">The first courses are on the way</p>
          <h2 className="mt-2 text-2xl font-extrabold leading-tight tracking-[-0.03em] sm:text-4xl">Every course here is taught by someone who does the job.</h2>
          <p className="mt-3 max-w-xl text-sm text-white/70 sm:text-base">We're opening with tutors from the field: engineers, validation leads, analysts, product people. Their courses come with their videos, their files and checks they write themselves.</p>
          <div className="mt-6 flex flex-wrap gap-2">
            <Link to="/teach" className="inline-flex h-11 items-center gap-1.5 rounded-full bg-white px-5 text-sm font-semibold text-[#00041d] hover:bg-[#e8f0ff]"><GraduationCap className="h-4 w-4" />Teach on Skillfirms</Link>
            <Link to="/roles" className="inline-flex h-11 items-center gap-1.5 rounded-full border border-white/25 px-5 text-sm font-semibold hover:bg-white/10">See career paths<ArrowRight className="h-4 w-4" /></Link>
          </div>
        </div>
        <ul className="grid gap-3">
          {[
            { icon: Video, t: "Video lessons", d: "Upload or link from YouTube, Vimeo or Loom, with transcripts." },
            { icon: FileStack, t: "All the material", d: "Slides, PDFs, spreadsheets, templates: downloads in every lesson." },
            { icon: ListChecks, t: "Checks, exams and projects", d: "The tutor writes them and reviews the work. Pass to earn the certificate." },
          ].map(({ icon: Icon, t, d }) => (
            <li key={t} className="flex gap-3 rounded-2xl bg-white/[0.06] p-4 ring-1 ring-white/10">
              <span className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-white/10 text-[#9db7ff]"><Icon className="h-5 w-5" /></span>
              <span><span className="block text-sm font-semibold">{t}</span><span className="block text-sm text-white/65">{d}</span></span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
