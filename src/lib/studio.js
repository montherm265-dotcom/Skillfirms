import { supabase } from "@/lib/supabaseClient";

// Expert course studio (migration 0030). Every write goes through checked
// database functions; nothing is public until an admin approves it.
const friendly = (error, fallback) => {
  const m = String(error?.message ?? "");
  const known = m.match(/^[a-z_]+: (.+)$/);
  return new Error(known ? known[1] : fallback);
};

export async function loadStudioCourses() {
  const { data, error } = await supabase.rpc("skillfirms_studio_courses");
  if (error) throw friendly(error, "Couldn't load your courses.");
  return data ?? [];
}

export async function loadStudioCourse(id) {
  const { data, error } = await supabase.rpc("skillfirms_studio_course", { p_course_id: id });
  if (error) throw friendly(error, "Couldn't open this course.");
  return data;
}

export async function saveStudioCourse(id, course) {
  const { data, error } = await supabase.rpc("skillfirms_studio_save", { p_course_id: id ?? null, p_course: course });
  if (error) throw friendly(error, "Couldn't save. Try again.");
  return data;
}

export async function submitStudioCourse(id) {
  // The tutor's confirmation (TeachingPledge in StudioEditor), recorded on
  // the course; the server refuses a course sent without it.
  const pledge = await supabase.rpc("skillfirms_accept_teaching_pledge", { p_course_id: id });
  if (pledge.error) throw friendly(pledge.error, "Couldn't send it for review.");
  const { error } = await supabase.rpc("skillfirms_studio_submit", { p_course_id: id });
  if (error) throw friendly(error, "Couldn't send it for review.");
}

export async function uploadCourseVideo(userId, file) {
  if (file.size > 50 * 1024 * 1024) throw new Error("Uploads can be up to 50 MB. For longer videos, put them on YouTube (unlisted), Vimeo or Loom and paste the link.");
  const ext = (file.name.split(".").pop() || "mp4").toLowerCase().replace(/[^a-z0-9]/g, "");
  const path = `${userId}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from("course-videos").upload(path, file, { contentType: file.type || "video/mp4", upsert: false });
  if (error) throw new Error("Upload failed. Try again, or paste a YouTube/Vimeo/Loom link instead.");
  return supabase.storage.from("course-videos").getPublicUrl(path).data.publicUrl;
}

// ref: the expert's own link code, if the learner came through it (95% of net revenue to the tutor).
export async function buyCourse(courseId, ref = null) {
  const { data, error } = await supabase.rpc("skillfirms_buy_course_v2", { p_course_id: courseId, p_ref: ref });
  if (error) throw friendly(error, "Couldn't start the purchase.");
  return data;
}

export async function loadMyPurchase(userId, courseId) {
  if (!userId) return null;
  const { data } = await supabase.from("skillfirms_course_purchases").select("status, payment_status, price_cents, list_price_cents, discount_kind").eq("user_id", userId).eq("course_id", courseId).maybeSingle();
  return data ?? null;
}

// A video link to something we can embed.
export function videoEmbed(url) {
  if (!url) return null;
  let u;
  try { u = new URL(url); } catch { return null; }
  const host = u.hostname.replace(/^www\./, "");
  if (host === "youtube.com" || host === "m.youtube.com") {
    const id = u.searchParams.get("v") || (u.pathname.startsWith("/shorts/") ? u.pathname.split("/")[2] : null);
    return id ? { kind: "iframe", src: `https://www.youtube-nocookie.com/embed/${id}` } : null;
  }
  if (host === "youtu.be") return { kind: "iframe", src: `https://www.youtube-nocookie.com/embed/${u.pathname.slice(1)}` };
  if (host === "vimeo.com") { const id = u.pathname.split("/").filter(Boolean)[0]; return /^\d+$/.test(id ?? "") ? { kind: "iframe", src: `https://player.vimeo.com/video/${id}` } : null; }
  if (host === "player.vimeo.com") return { kind: "iframe", src: url };
  if (host === "loom.com") { const id = u.pathname.split("/").filter(Boolean)[1]; return id ? { kind: "iframe", src: `https://www.loom.com/embed/${id}` } : null; }
  if (/\.(mp4|webm|mov)(\?|$)/i.test(u.pathname) || host.endsWith("supabase.co")) return { kind: "video", src: url };
  return null;
}

// Lesson files: PDFs, slides, sheets, templates... Private bucket; the
// database only lets people who can open the course download them.
export const FILE_LIMIT_MB = 50;
export async function uploadCourseFile(userId, file) {
  if (file.size > FILE_LIMIT_MB * 1024 * 1024) throw new Error(`Files can be up to ${FILE_LIMIT_MB} MB each.`);
  const clean = file.name.normalize("NFKD").replace(/[^\w.\- ]+/g, "").replace(/\s+/g, "-").replace(/^[.-]+/, "").slice(-120) || "file";
  const path = `${userId}/${crypto.randomUUID()}/${clean}`;
  const { error } = await supabase.storage.from("course-files").upload(path, file, { contentType: file.type || "application/octet-stream", upsert: false });
  if (error) throw new Error("Upload failed. Try again.");
  return { path, name: file.name.slice(0, 200), size: file.size, type: file.type || "" };
}

export async function courseFileUrl(path, download = true) {
  const name = path.split("/").pop();
  const { data, error } = await supabase.storage.from("course-files").createSignedUrl(path, 600, download ? { download: name } : undefined);
  if (error || !data?.signedUrl) throw new Error("You can open this file once you have access to the course.");
  return data.signedUrl;
}

export async function uploadCourseCover(userId, file) {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) throw new Error("Use a JPG, PNG or WebP image.");
  if (file.size > 5 * 1024 * 1024) throw new Error("Cover images can be up to 5 MB.");
  const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
  const path = `${userId}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from("course-covers").upload(path, file, { contentType: file.type, upsert: false });
  if (error) throw new Error("Upload failed. Try again.");
  return supabase.storage.from("course-covers").getPublicUrl(path).data.publicUrl;
}

export function fileSize(n) {
  if (!n) return "";
  if (n < 1024 * 1024) return `${Math.max(1, Math.round(n / 1024))} KB`;
  return `${(n / 1024 / 1024).toFixed(n < 10 * 1024 * 1024 ? 1 : 0)} MB`;
}
