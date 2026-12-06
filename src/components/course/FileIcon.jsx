import { File, FileArchive, FileImage, FileSpreadsheet, FileText, Presentation } from "lucide-react";

// An icon and a colour for a file, from its name.
export function fileKind(name = "") {
  const ext = name.split(".").pop().toLowerCase();
  if (ext === "pdf") return { Icon: FileText, tint: "bg-red-500/10 text-red-600", label: "PDF" };
  if (["ppt", "pptx", "key", "odp"].includes(ext)) return { Icon: Presentation, tint: "bg-orange-500/10 text-orange-600", label: "Slides" };
  if (["xls", "xlsx", "csv", "ods", "numbers"].includes(ext)) return { Icon: FileSpreadsheet, tint: "bg-emerald-500/10 text-emerald-600", label: "Sheet" };
  if (["doc", "docx", "odt", "rtf", "txt", "md", "pages"].includes(ext)) return { Icon: FileText, tint: "bg-blue-500/10 text-blue-600", label: "Document" };
  if (["zip", "rar", "7z", "tar", "gz"].includes(ext)) return { Icon: FileArchive, tint: "bg-violet-500/10 text-violet-600", label: "Archive" };
  if (["png", "jpg", "jpeg", "webp", "gif", "svg"].includes(ext)) return { Icon: FileImage, tint: "bg-pink-500/10 text-pink-600", label: "Image" };
  return { Icon: File, tint: "bg-secondary text-muted-foreground", label: ext ? ext.toUpperCase() : "File" };
}

export default function FileIcon({ name, className = "h-10 w-10" }) {
  const { Icon, tint } = fileKind(name);
  return <span className={`flex flex-none items-center justify-center rounded-lg ${tint} ${className}`}><Icon className="h-5 w-5" /></span>;
}
