import TutorTools from "@/components/course/TutorTools";
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import { ArrowDown, ArrowUp, CheckCircle2, Circle, Film, ImagePlus, Paperclip, Plus, Send, Trash2, Upload, X } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabaseClient";
import { FILE_LIMIT_MB, fileSize, loadStudioCourse, saveStudioCourse, submitStudioCourse, uploadCourseCover, uploadCourseFile, uploadCourseVideo, videoEmbed } from "@/lib/studio";
import FileIcon from "@/components/course/FileIcon";
import { EXPERT_SHARE, dollars, parsePrice, setCheckMinutes } from "@/lib/plans";
import VideoPlayer from "@/components/course/VideoPlayer";
import ExamBuilder from "@/components/course/ExamBuilder";
import Seo from "@/components/seo/Seo";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";

const blankQuestion = () => ({ question: "", choices: ["", "", "", ""], answer_index: 0 });
const blankLesson = () => ({ title: "", duration_minutes: 15, video_url: "", transcript: "", summary: "", sections: [{ heading: "", body: "" }], key_points: [""], resources: [], questions: [blankQuestion(), blankQuestion(), blankQuestion()] });
const input = "w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring/20";

// Build or edit an expert course: details, skills, price, lessons (video,
// text, key points, graded questions). Save as a draft; send for review.
export default function StudioEditor() {
  const { id } = useParams();
  const isNew = id === "new";
  const { user } = useAuth();
  const navigate = useNavigate();
  const [course, setCourse] = useState(isNew ? { title: "", description: "", level: "beginner", price_cents: 2900, skill_ids: [], outcomes: ["", "", "", ""], requirements: [""], audience: "", cover_url: "", promo_video_url: "", lessons: [blankLesson()] } : null);
  const [skills, setSkills] = useState([]);
  const [open, setOpen] = useState(0);
  const [busy, setBusy] = useState(null);
  const [pledge, setPledge] = useState(false);
  const [skillFilter, setSkillFilter] = useState("");
  const [checkMinutes, setCheckMinutesState] = useState("");
  const [firstDiscount, setFirstDiscount] = useState(true);
  const [priceText, setPriceText] = useState(null);
  const [examSize, setExamSize] = useState(null);

  useEffect(() => {
    supabase.from("skillfirms_skills").select("id, name").order("name").then(({ data }) => setSkills(data ?? []));
    if (!isNew) loadStudioCourse(id).then((c) => setCourse({ ...c, outcomes: c.outcomes?.length ? c.outcomes : ["", "", "", ""], requirements: c.requirements?.length ? c.requirements : [""], audience: c.audience ?? "", cover_url: c.cover_url ?? "", promo_video_url: c.promo_video_url ?? "", lessons: c.lessons.length ? c.lessons.map((l) => ({ ...l, resources: l.resources ?? [], video_url: l.video_url ?? "", key_points: l.key_points.length ? l.key_points : [""], sections: l.sections.length ? l.sections : [{ heading: "", body: "" }] })) : [blankLesson()] })).catch((e) => { toast.error(e.message); navigate("/teach"); });
    if (!isNew) supabase.from("skillfirms_courses").select("check_minutes, first_course_discount, exam_size").eq("id", id).maybeSingle()
      .then(({ data, error }) => { if (!error) { setCheckMinutesState(data?.check_minutes ? String(data.check_minutes) : ""); setFirstDiscount(data?.first_course_discount !== false); setExamSize(data?.exam_size ?? null); } });
  }, [id, isNew, navigate]);

  const set = (patch) => setCourse((c) => ({ ...c, ...patch }));
  const setLesson = (i, patch) => setCourse((c) => ({ ...c, lessons: c.lessons.map((l, j) => (j === i ? { ...l, ...patch } : l)) }));
  const shownSkills = useMemo(() => skills.filter((s) => s.name.toLowerCase().includes(skillFilter.toLowerCase())), [skills, skillFilter]);

  const readiness = useMemo(() => {
    if (!course) return [];
    const ls = course.lessons;
    return [
      ["A title", course.title.trim().length >= 5],
      ["A cover image", Boolean(course.cover_url)],
      ["At least 4 things learners will be able to do", course.outcomes.filter((o) => o.trim()).length >= 4],
      ["At least 2 lessons", ls.length >= 2],
      ["Skills this course teaches", course.skill_ids.length > 0],
      ["A video or 300+ characters in every lesson", ls.every((l) => l.video_url.trim() || l.sections.map((s) => s.body).join(" ").length >= 300)],
      ...((course.certificate_rule ?? "checks") !== "project" && examSize ? [["A final-exam bank at least twice the exam size (below)", true]] : []),
      ...((course.certificate_rule ?? "checks") !== "project" && !examSize ? [["3+ graded questions in every lesson (or a final exam, below)", ls.every((l) => l.questions.filter((q) => q.question.trim() && q.choices.filter((c) => c.trim()).length >= 2).length >= 3)]] : []),
      ...((course.certificate_rule ?? "checks") !== "checks" ? [["A project brief (40+ characters) and a number of days", (course.project_brief ?? "").trim().length >= 40 && Number(course.project_days) >= 1]] : []),
    ];
  }, [course, examSize]);

  function payload() {
    return {
      ...course,
      price_cents: parsePrice(priceText ?? String((course.price_cents ?? 0) / 100)) ?? 2900,
      outcomes: course.outcomes.filter((o) => o.trim()),
      requirements: course.requirements.filter((o) => o.trim()),
      lessons: course.lessons.map((l) => ({
        ...l,
        key_points: l.key_points.filter((k) => k.trim()),
        sections: l.sections.filter((s) => s.body.trim()),
        questions: l.questions.filter((q) => q.question.trim()).map((q) => {
          const kept = q.choices.map((c, i) => ({ c: c.trim(), i })).filter((x) => x.c);
          return { question: q.question, choices: kept.map((x) => x.c), answer_index: Math.max(0, kept.findIndex((x) => x.i === q.answer_index)) };
        }),
      })),
    };
  }

  async function save(thenSubmit = false) {
    if (parsePrice(priceText ?? String((course.price_cents ?? 0) / 100)) == null) { toast.error("Expert courses are paid: pick a price from $9 to $199."); return; }
    setBusy(thenSubmit ? "submit" : "save");
    try {
      const newId = await saveStudioCourse(isNew ? null : id, payload());
      await setCheckMinutes(newId, Number(checkMinutes) || null);
      await supabase.rpc("skillfirms_studio_set_first_discount", { p_course_id: newId, p_on: firstDiscount });
      if (thenSubmit) { await submitStudioCourse(newId); toast.success("Sent for review. We'll check it soon."); navigate("/teach"); return; }
      toast.success("Saved");
      if (isNew) navigate(`/teach/${newId}`, { replace: true });
    } catch (e) { toast.error(e.message); } finally { setBusy(null); }
  }

  async function upload(i, file) {
    if (!file) return;
    setBusy(`up${i}`);
    try { setLesson(i, { video_url: await uploadCourseVideo(user.id, file) }); toast.success("Video uploaded"); }
    catch (e) { toast.error(e.message); } finally { setBusy(null); }
  }

  async function addFiles(i, list) {
    const files = [...(list ?? [])];
    if (!files.length) return;
    const room = 20 - (course.lessons[i].resources?.length ?? 0);
    if (files.length > room) toast.error(`Up to 20 files per lesson; adding the first ${Math.max(room, 0)}.`);
    setBusy(`files${i}`);
    for (const file of files.slice(0, Math.max(room, 0))) {
      try {
        const r = await uploadCourseFile(user.id, file);
        setCourse((c) => ({ ...c, lessons: c.lessons.map((l, j) => (j === i ? { ...l, resources: [...(l.resources ?? []), r] } : l)) }));
      } catch (e) { toast.error(`${file.name}: ${e.message}`); }
    }
    setBusy(null);
  }

  async function addCover(file) {
    if (!file) return;
    setBusy("cover");
    try { set({ cover_url: await uploadCourseCover(user.id, file) }); toast.success("Cover added. Save to keep it."); }
    catch (e) { toast.error(e.message); } finally { setBusy(null); }
  }

  const listEditor = (key, placeholder, max) => (
    <div className="space-y-1.5">
      {course[key].map((v, k) => (
        <div key={k} className="flex items-center gap-2">
          <input value={v} maxLength={200} onChange={(e) => set({ [key]: course[key].map((x, m) => (m === k ? e.target.value : x)) })} placeholder={placeholder(k)} className={`${input} flex-1`} />
          {course[key].length > 1 && <button type="button" aria-label="Remove" onClick={() => set({ [key]: course[key].filter((_, m) => m !== k) })} className="text-muted-foreground hover:text-destructive"><X className="h-4 w-4" /></button>}
        </div>
      ))}
      {course[key].length < max && <button type="button" onClick={() => set({ [key]: [...course[key], ""] })} className="text-sm font-medium text-mastery hover:underline">+ Add one</button>}
    </div>
  );

  if (!course) return <div className="section-pad"><div className="mx-auto max-w-4xl space-y-3"><Skeleton className="h-10 w-1/2" /><Skeleton className="h-64 w-full" /></div></div>;
  const allReady = readiness.every(([, ok]) => ok);

  return (
    <div className="section-pad">
      <Seo title={course.title || "New course"} canonical="/teach" />
      <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="min-w-0 space-y-6">
          <Link to="/teach" className="text-sm text-muted-foreground hover:text-foreground">← Your courses</Link>
          {course.review_state === "changes_requested" && course.review_note && <p className="rounded-xl bg-destructive/10 p-3 text-sm"><b>Changes requested:</b> {course.review_note}</p>}

          <section className="space-y-3 rounded-2xl border border-border bg-card p-5">
            <input value={course.title} onChange={(e) => set({ title: e.target.value })} maxLength={120} placeholder="Course title" aria-label="Course title" className="w-full bg-transparent text-3xl font-extrabold tracking-[-0.03em] outline-none placeholder:text-muted-foreground/50" />
            <Textarea value={course.description ?? ""} onChange={(e) => set({ description: e.target.value })} maxLength={4000} placeholder="What will people be able to do after this course? Who is it for?" className="min-h-24" />
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-sm font-medium">Level
                <select value={course.level} onChange={(e) => set({ level: e.target.value })} className={`mt-1 ${input}`}>
                  <option value="beginner">Beginner</option><option value="intermediate">Intermediate</option><option value="advanced">Advanced</option>
                </select>
              </label>
              <label className="text-sm font-medium">Price (USD)
                <input value={priceText ?? (course.price_cents ? String(course.price_cents / 100) : "")} onChange={(e) => setPriceText(e.target.value)}
                  inputMode="decimal" placeholder="9 to 199" className={`mt-1 ${input}`} />
                {(() => {
                  const c = parsePrice(priceText ?? String((course.price_cents ?? 0) / 100));
                  if (c == null) return <span className="mt-1 block text-xs font-normal text-destructive">Expert courses are paid: $9 to $199. You can change it any time.</span>;
                  return <span className="mt-1 block text-xs font-normal text-muted-foreground">Before taxes, you keep about {dollars(Math.round(Math.max(c - Math.round(c * 0.03) - 30, 0) * EXPERT_SHARE.marketplace / 100))} ({EXPERT_SHARE.marketplace}% of net) when Skillfirms finds the learner on the web, {dollars(Math.round(Math.max(c - Math.round(c * 0.03) - 30, 0) * EXPERT_SHARE.expert_link / 100))} ({EXPERT_SHARE.expert_link}% of net) through your own link. Net = price − taxes − processing fee of 3% + $0.30 (or the app store's cut) − refunds.</span>;
                })()}
              </label>
              <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-border p-3 text-sm font-medium sm:col-span-2">
                <input type="checkbox" checked={firstDiscount} onChange={(e) => setFirstDiscount(e.target.checked)} className="mt-0.5 h-4 w-4 accent-[#1f4189]" />
                <span>20% off for learners buying their first course
                  <span className="mt-0.5 block text-xs font-normal text-muted-foreground">New learners see it on your course page. You keep your usual share of what they pay; a lower first price can win learners who then buy your next course at full price.</span>
                </span>
              </label>
              <div className="sm:col-span-2">
                <p className="text-sm font-medium">How learners earn your certificate</p>
                <div className="mt-1 grid gap-2 sm:grid-cols-3">
                  {[["checks", "Pass the checks", "The questions you write for each lesson"], ["project", "Do a project", "A real task you set; you review it"], ["both", "Both", "Pass the checks and the project"]].map(([v, t, d]) => (
                    <button key={v} type="button" aria-pressed={(course.certificate_rule ?? "checks") === v} onClick={() => set({ certificate_rule: v })}
                      className={`rounded-lg border p-3 text-left text-sm ${(course.certificate_rule ?? "checks") === v ? "border-[#1f4189] bg-[#1f4189]/5" : "border-border"}`}>
                      <span className="block font-semibold">{t}</span><span className="block text-xs text-muted-foreground">{d}</span>
                    </button>
                  ))}
                </div>
                {(course.certificate_rule ?? "checks") !== "checks" && (
                  <div className="mt-3 grid gap-3 sm:grid-cols-[minmax(0,1fr)_10rem]">
                    <label className="text-sm font-medium">The project
                      <textarea value={course.project_brief ?? ""} onChange={(e) => set({ project_brief: e.target.value })} maxLength={6000} rows={4}
                        placeholder="A real task from the job, e.g. Mark up the attached P&ID: find every control loop and list its instruments. Say what you'll check." className={`mt-1 ${input}`} />
                    </label>
                    <label className="text-sm font-medium">Days to finish
                      <input type="number" min={1} max={90} value={course.project_days ?? ""} onChange={(e) => set({ project_days: e.target.value })} placeholder="e.g. 7" className={`mt-1 ${input}`} />
                      <span className="mt-1 block text-xs font-normal text-muted-foreground">The clock starts when they press Start. You review what they send.</span>
                    </label>
                  </div>
                )}
              </div>
              <label className="text-sm font-medium sm:col-span-2">Time limit for each lesson's check
                <select value={checkMinutes} onChange={(e) => setCheckMinutesState(e.target.value)} className={`mt-1 ${input}`}>
                  <option value="">No time limit</option>
                  {[2, 3, 5, 10, 15, 20, 30, 45, 60, 90, 120].map((m) => <option key={m} value={m}>{m} minutes</option>)}
                </select>
                <span className="mt-1 block text-xs font-normal text-muted-foreground">With a limit, the questions only appear when the learner presses Start, and answers after the time runs out don't count.</span>
              </label>
            </div>
            <div>
              <p className="text-sm font-medium">Skills it teaches <span className="font-normal text-muted-foreground">({course.skill_ids.length}/6)</span></p>
              <input value={skillFilter} onChange={(e) => setSkillFilter(e.target.value)} placeholder="Filter skills" className={`mt-1 ${input}`} />
              <div className="mt-2 flex max-h-32 flex-wrap gap-1.5 overflow-y-auto">
                {shownSkills.map((s) => {
                  const on = course.skill_ids.includes(s.id);
                  return <button key={s.id} type="button" aria-pressed={on} disabled={!on && course.skill_ids.length >= 6} onClick={() => set({ skill_ids: on ? course.skill_ids.filter((x) => x !== s.id) : [...course.skill_ids, s.id] })}
                    className={`rounded-full border px-2.5 py-1 text-xs ${on ? "border-mastery bg-mastery/10 font-semibold text-mastery" : "border-border disabled:opacity-40"}`}>{s.name}</button>;
                })}
              </div>
            </div>
          </section>

          <section className="space-y-5 rounded-2xl border border-border bg-card p-5">
            <div>
              <h2 className="text-xl font-extrabold tracking-[-0.02em]">Course page</h2>
              <p className="text-sm text-muted-foreground">What learners see before they buy. A good cover and clear outcomes sell the course.</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-[16rem_minmax(0,1fr)]">
              <div>
                <p className="text-sm font-medium">Cover image</p>
                <label className="group relative mt-1 flex aspect-[16/9] cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-dashed border-border bg-secondary/40 hover:border-[#1f4189]/50">
                  {course.cover_url ? <img src={course.cover_url} alt="Course cover" className="h-full w-full object-cover" /> : (
                    <span className="flex flex-col items-center gap-1 px-3 text-center text-xs text-muted-foreground"><ImagePlus className="h-6 w-6" />{busy === "cover" ? "Uploading…" : "Upload a cover"}<span>1280×720, JPG/PNG/WebP, up to 5 MB</span></span>
                  )}
                  {course.cover_url && <span className="absolute inset-x-0 bottom-0 bg-black/55 py-1 text-center text-xs font-medium text-white opacity-0 transition group-hover:opacity-100">{busy === "cover" ? "Uploading…" : "Change cover"}</span>}
                  <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => addCover(e.target.files?.[0])} />
                </label>
                {course.cover_url && <button type="button" onClick={() => set({ cover_url: "" })} className="mt-1 text-xs text-muted-foreground hover:text-destructive">Remove cover</button>}
              </div>
              <div className="min-w-0 space-y-3">
                <label className="block text-sm font-medium">Intro video <span className="font-normal text-muted-foreground">(optional, free for anyone to watch)</span>
                  <input value={course.promo_video_url} onChange={(e) => set({ promo_video_url: e.target.value })} placeholder="YouTube, Vimeo or Loom link: 1-2 minutes on what they'll learn" className={`mt-1 ${input}`} />
                  {course.promo_video_url.trim() && !videoEmbed(course.promo_video_url.trim()) && <span className="mt-1 block text-xs font-normal text-destructive">That link can't be played. Use YouTube, Vimeo or Loom.</span>}
                </label>
                <label className="block text-sm font-medium">Who it's for
                  <Textarea value={course.audience} onChange={(e) => set({ audience: e.target.value })} maxLength={1000} placeholder="e.g. Junior validation engineers who will write their first IQ/OQ protocols." className="mt-1 min-h-16" />
                </label>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-sm font-medium">What learners will be able to do <span className="font-normal text-muted-foreground">(4-10)</span></p>
                <div className="mt-1">{listEditor("outcomes", (k) => ["Write a URS a vendor can quote against", "Run a risk assessment for a new system", "Spot the gaps in an IQ protocol", "Explain your choices to an auditor"][k] ?? `Outcome ${k + 1}`, 10)}</div>
              </div>
              <div>
                <p className="text-sm font-medium">Requirements <span className="font-normal text-muted-foreground">(optional)</span></p>
                <div className="mt-1">{listEditor("requirements", (k) => (k === 0 ? "e.g. Basic Excel" : `Requirement ${k + 1}`), 8)}</div>
              </div>
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl font-extrabold tracking-[-0.03em]">Lessons</h2>
            {course.lessons.map((l, i) => {
              const isOpen = open === i;
              const embed = l.video_url.trim() ? videoEmbed(l.video_url.trim()) : null;
              return (
                <div key={i} className="overflow-hidden rounded-2xl border border-border bg-card">
                  <div className="flex items-center gap-2 bg-secondary/40 px-4 py-3">
                    <button type="button" onClick={() => setOpen(isOpen ? -1 : i)} className="min-w-0 flex-1 truncate text-left font-semibold">{i + 1}. {l.title || "Untitled lesson"}{l.video_url && <Film className="ml-2 inline h-4 w-4 text-mastery" />}{l.resources?.length > 0 && <span className="ml-2 inline-flex items-center gap-0.5 text-xs font-normal text-muted-foreground"><Paperclip className="h-3.5 w-3.5" />{l.resources.length}</span>}</button>
                    <button type="button" aria-label="Move up" disabled={i === 0} onClick={() => setCourse((c) => { const ls = [...c.lessons]; [ls[i - 1], ls[i]] = [ls[i], ls[i - 1]]; return { ...c, lessons: ls }; })} className="p-1 text-muted-foreground disabled:opacity-30"><ArrowUp className="h-4 w-4" /></button>
                    <button type="button" aria-label="Move down" disabled={i === course.lessons.length - 1} onClick={() => setCourse((c) => { const ls = [...c.lessons]; [ls[i + 1], ls[i]] = [ls[i], ls[i + 1]]; return { ...c, lessons: ls }; })} className="p-1 text-muted-foreground disabled:opacity-30"><ArrowDown className="h-4 w-4" /></button>
                    <button type="button" aria-label="Remove lesson" disabled={course.lessons.length === 1} onClick={() => { if (window.confirm("Remove this lesson?")) setCourse((c) => ({ ...c, lessons: c.lessons.filter((_, j) => j !== i) })); }} className="p-1 text-muted-foreground hover:text-destructive disabled:opacity-30"><Trash2 className="h-4 w-4" /></button>
                  </div>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden">
                        <div className="space-y-4 p-4">
                          <div className="grid gap-3 sm:grid-cols-[1fr_8rem]">
                            <input value={l.title} onChange={(e) => setLesson(i, { title: e.target.value })} maxLength={200} placeholder="Lesson title" aria-label="Lesson title" className={input} />
                            <input type="number" min={1} max={240} value={l.duration_minutes} onChange={(e) => setLesson(i, { duration_minutes: Number(e.target.value) })} aria-label="Minutes" className={input} />
                          </div>
                          <div className="rounded-xl border border-dashed border-border p-3">
                            <p className="flex items-center gap-1.5 text-sm font-medium"><Film className="h-4 w-4 text-mastery" />Video <span className="font-normal text-muted-foreground">(optional)</span></p>
                            <div className="mt-2 flex flex-wrap gap-2">
                              <input value={l.video_url} onChange={(e) => setLesson(i, { video_url: e.target.value })} placeholder="Paste a YouTube, Vimeo or Loom link" className={`${input} min-w-0 flex-1`} />
                              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-sm hover:bg-secondary">
                                <Upload className="h-4 w-4" />{busy === `up${i}` ? "Uploading…" : "Upload (≤50 MB)"}
                                <input type="file" accept="video/mp4,video/webm,video/quicktime" className="hidden" onChange={(e) => upload(i, e.target.files?.[0])} />
                              </label>
                            </div>
                            {l.video_url.trim() && !embed && <p className="mt-1 text-xs text-destructive">That link can't be played. Use YouTube, Vimeo, Loom or an upload.</p>}
                            {embed && <div className="mt-3"><VideoPlayer url={l.video_url.trim()} title={l.title} /></div>}
                            {l.video_url.trim() && (
                              <Textarea value={l.transcript ?? ""} onChange={(e) => setLesson(i, { transcript: e.target.value.slice(0, 60000) })}
                                placeholder="Transcript (recommended): paste what you say in the video. Learners can read and search it, and it makes the lesson accessible."
                                className="mt-3 min-h-24 text-sm" />
                            )}
                          </div>
                          <Textarea value={l.summary} onChange={(e) => setLesson(i, { summary: e.target.value })} maxLength={500} placeholder="One or two sentences: what this lesson teaches" className="min-h-16" />
                          {l.sections.map((s, k) => (
                            <div key={k} className="space-y-2 rounded-xl bg-secondary/40 p-3">
                              <input value={s.heading} onChange={(e) => setLesson(i, { sections: l.sections.map((x, m) => (m === k ? { ...x, heading: e.target.value } : x)) })} placeholder="Section heading" className={input} />
                              <Textarea value={s.body} onChange={(e) => setLesson(i, { sections: l.sections.map((x, m) => (m === k ? { ...x, body: e.target.value } : x)) })} placeholder={"Teach it. Blank line = new paragraph; lines starting with \"- \" become bullets."} className="min-h-32" />
                            </div>
                          ))}
                          <button type="button" onClick={() => setLesson(i, { sections: [...l.sections, { heading: "", body: "" }] })} className="text-sm font-medium text-mastery hover:underline">+ Add a section</button>
                          <div className="rounded-xl border border-dashed border-border p-3">
                            <p className="flex items-center gap-1.5 text-sm font-medium"><Paperclip className="h-4 w-4 text-mastery" />Files <span className="font-normal text-muted-foreground">(slides, PDFs, spreadsheets, templates, code, anything: up to {FILE_LIMIT_MB} MB each)</span></p>
                            {(l.resources ?? []).length > 0 && (
                              <ul className="mt-2 space-y-1.5">
                                {l.resources.map((r, k) => (
                                  <li key={r.path} className="flex items-center gap-2.5 rounded-lg bg-secondary/50 p-2">
                                    <FileIcon name={r.name} className="h-8 w-8" />
                                    <span className="min-w-0 flex-1 truncate text-sm">{r.name}<span className="ml-2 text-xs text-muted-foreground">{fileSize(r.size)}</span></span>
                                    <button type="button" aria-label={`Remove ${r.name}`} onClick={() => setLesson(i, { resources: l.resources.filter((_, m) => m !== k) })} className="p-1 text-muted-foreground hover:text-destructive"><X className="h-4 w-4" /></button>
                                  </li>
                                ))}
                              </ul>
                            )}
                            <label
                              onDragOver={(e) => e.preventDefault()}
                              onDrop={(e) => { e.preventDefault(); addFiles(i, e.dataTransfer.files); }}
                              className="mt-2 flex cursor-pointer flex-col items-center justify-center gap-1 rounded-lg bg-secondary/40 px-3 py-4 text-center text-sm text-muted-foreground hover:bg-secondary">
                              <Upload className="h-5 w-5" />{busy === `files${i}` ? "Uploading…" : "Drop files here or tap to choose"}
                              <span className="text-xs">Learners download them from the lesson. Only people with access to the course can open them.</span>
                              <input type="file" multiple className="hidden" onChange={(e) => { addFiles(i, e.target.files); e.target.value = ""; }} />
                            </label>
                          </div>
                          <div>
                            <p className="text-sm font-medium">Key points</p>
                            {l.key_points.map((kp, k) => <input key={k} value={kp} onChange={(e) => setLesson(i, { key_points: l.key_points.map((x, m) => (m === k ? e.target.value : x)) })} placeholder={`Key point ${k + 1}`} className={`mt-1 ${input}`} />)}
                            {l.key_points.length < 6 && <button type="button" onClick={() => setLesson(i, { key_points: [...l.key_points, ""] })} className="mt-1 text-sm font-medium text-mastery hover:underline">+ Add a key point</button>}
                          </div>
                          <div>
                            <p className="text-sm font-medium">Graded questions <span className="font-normal text-muted-foreground">({(course.certificate_rule ?? "checks") === "project" ? "optional for a project-only course" : "3-5"}; tap the circle to mark the right answer)</span></p>
                            {l.questions.map((q, k) => (
                              <div key={k} className="mt-2 space-y-2 rounded-xl border border-border p-3">
                                <div className="flex gap-2">
                                  <input value={q.question} onChange={(e) => setLesson(i, { questions: l.questions.map((x, m) => (m === k ? { ...x, question: e.target.value } : x)) })} placeholder={`Question ${k + 1}`} className={`${input} flex-1`} />
                                  {l.questions.length > 3 && <button type="button" aria-label="Remove question" onClick={() => setLesson(i, { questions: l.questions.filter((_, m) => m !== k) })} className="text-muted-foreground hover:text-destructive"><Trash2 className="h-4 w-4" /></button>}
                                </div>
                                {q.choices.map((c, n) => (
                                  <div key={n} className="flex items-center gap-2">
                                    <button type="button" aria-label={`Mark choice ${n + 1} as right`} onClick={() => setLesson(i, { questions: l.questions.map((x, m) => (m === k ? { ...x, answer_index: n } : x)) })}>
                                      {q.answer_index === n ? <CheckCircle2 className="h-5 w-5 text-mastery" /> : <Circle className="h-5 w-5 text-muted-foreground" />}
                                    </button>
                                    <input value={c} onChange={(e) => setLesson(i, { questions: l.questions.map((x, m) => (m === k ? { ...x, choices: x.choices.map((y, z) => (z === n ? e.target.value : y)) } : x)) })} placeholder={`Choice ${n + 1}`} className={`${input} flex-1`} />
                                  </div>
                                ))}
                              </div>
                            ))}
                            {l.questions.length < 5 && <button type="button" onClick={() => setLesson(i, { questions: [...l.questions, blankQuestion()] })} className="mt-2 text-sm font-medium text-mastery hover:underline">+ Add a question</button>}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
            {course.lessons.length < 40 && <Button variant="outline" onClick={() => { setCourse((c) => ({ ...c, lessons: [...c.lessons, blankLesson()] })); setOpen(course.lessons.length); }}><Plus className="h-4 w-4" />Add a lesson</Button>}
          </section>
          {isNew ? <p className="rounded-xl border border-dashed border-border p-4 text-sm text-muted-foreground">Save the draft once to set up the final exam, project reviews and the yearly check.</p>
            : <ExamBuilder courseId={id} onSize={setExamSize} />}
          {!isNew && <TutorTools courseId={id} />}
        </div>

        <aside>
          <div className="space-y-3 rounded-2xl border border-border bg-card p-5 lg:sticky lg:top-20">
            <p className="font-semibold">Ready for review?</p>
            <ul className="space-y-1.5 text-sm">
              {readiness.map(([label, ok]) => <li key={label} className="flex items-start gap-2">{ok ? <CheckCircle2 className="mt-0.5 h-4 w-4 flex-none text-mastery" /> : <Circle className="mt-0.5 h-4 w-4 flex-none text-muted-foreground" />}<span className={ok ? "" : "text-muted-foreground"}>{label}</span></li>)}
            </ul>
            <Button variant="outline" className="w-full" onClick={() => save(false)} disabled={!!busy}>{busy === "save" ? "Saving…" : "Save draft"}</Button>
            <label className="flex items-start gap-2 rounded-xl border border-border bg-secondary/40 p-3 text-xs leading-relaxed">
              <input type="checkbox" className="mt-0.5" checked={pledge} onChange={(e) => setPledge(e.target.checked)} />
              <span>
                I confirm this course teaches <b>general industry skills and public tools</b>, not my employer's (or anyone's) confidential information or internal workflows; that <b>my employment contract allows</b> outside teaching; and that the course doesn't claim to be made or endorsed by my employer.{" "}
                <a href="/terms/payments#instructor-rules" target="_blank" rel="noreferrer" className="font-semibold text-[#1f4189] hover:underline">Tutor rules</a>
              </span>
            </label>
            <Button className="w-full" onClick={() => save(true)} disabled={!!busy || !allReady || !pledge}><Send className="h-4 w-4" />{busy === "submit" ? "Sending…" : "Send for review"}</Button>
            <p className="text-xs text-muted-foreground">Skillfirms checks every course before it goes live. Once live, learners who meet your certificate rule earn a certificate that counts as verified proof on Talfirms. You keep 60% of the net revenue from sales Skillfirms brings and 95% through your own link; every sale shows the math.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
