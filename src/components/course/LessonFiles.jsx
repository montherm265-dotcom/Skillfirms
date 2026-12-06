import { useState } from "react";
import { Download, Paperclip } from "lucide-react";
import { toast } from "sonner";
import { courseFileUrl, fileSize } from "@/lib/studio";
import FileIcon, { fileKind } from "@/components/course/FileIcon";

// The files a tutor attached to a lesson, ready to download.
export default function LessonFiles({ files }) {
  const [busy, setBusy] = useState(null);
  if (!files?.length) return null;
  async function open(f) {
    setBusy(f.path);
    try { window.location.assign(await courseFileUrl(f.path)); }
    catch (e) { toast.error(e.message); }
    finally { setBusy(null); }
  }
  return (
    <section className="mt-8 rounded-2xl border border-border bg-card p-4 sm:p-5" aria-label="Lesson files">
      <p className="flex items-center gap-2 font-semibold"><Paperclip className="h-4 w-4 text-[#1f4189]" />Files for this lesson <span className="text-sm font-normal text-muted-foreground">{files.length}</span></p>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {files.map((f) => (
          <li key={f.path}>
            <button type="button" onClick={() => open(f)} disabled={busy === f.path}
              className="group flex w-full min-w-0 items-center gap-3 rounded-xl border border-border p-2.5 text-left transition hover:border-[#1f4189]/40 hover:bg-[#1f4189]/[0.03]">
              <FileIcon name={f.name} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{f.name}</span>
                <span className="block text-xs text-muted-foreground">{[fileKind(f.name).label, fileSize(f.size)].filter(Boolean).join(" · ")}</span>
              </span>
              <Download className={`h-4 w-4 flex-none text-muted-foreground group-hover:text-[#1f4189] ${busy === f.path ? "animate-pulse" : ""}`} />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
