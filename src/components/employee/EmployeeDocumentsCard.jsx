import { useState } from "react";
import { Download, FileText, FolderOpen, Upload, X } from "lucide-react";
import { useWorkspace } from "../../context/WorkspaceContext";

const displayDate = (value) => new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
const formatSize = (bytes) => bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

export default function EmployeeDocumentsCard({ employee }) {
  const { employeeDocuments, setEmployeeDocuments, addNotification } = useWorkspace();
  const [category, setCategory] = useState("Identity document");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const documents = employeeDocuments.filter((document) => document.employeeId === employee.employeeId).sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt));

  const upload = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    setMessage(""); setError("");
    if (!file) return;
    if (!/^(application\/pdf|image\/(png|jpeg|webp))$/.test(file.type)) { setError("Upload a PDF, PNG, JPG, or WebP file."); return; }
    if (file.size > 1024 * 1024) { setError("Each document must be 1 MB or smaller in this demo workspace."); return; }
    const reader = new FileReader();
    reader.onerror = () => setError("Could not read this file. Please try again.");
    reader.onload = () => {
      const document = { id: `DOC-${employee.employeeId}-${Date.now()}`, employeeId: employee.employeeId, name: file.name, category, type: file.type, size: file.size, dataUrl: reader.result, uploadedAt: new Date().toISOString(), reviewStatus: "Awaiting review" };
      setEmployeeDocuments((current) => [document, ...current]);
      addNotification(employee.employeeId, "Document uploaded", `${file.name} was added to your documents.`, "success");
      setMessage(`${file.name} uploaded.`);
    };
    reader.readAsDataURL(file);
  };

  const remove = (documentId) => setEmployeeDocuments((current) => current.filter((document) => !(document.id === documentId && document.employeeId === employee.employeeId)));

  return <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm sm:p-5">
    <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-info-bg)] text-[var(--color-info)]">
          <FolderOpen size={18} />
        </span>
        <div>
          <h2 className="text-sm font-bold text-[var(--color-text-primary)]">My documents</h2>
          <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">Upload and access your personal files</p>
        </div>
      </div>
      <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto">
        <select aria-label="Document category" value={category} onChange={(event) => setCategory(event.target.value)} className="col-span-2 w-full min-w-0 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-2.5 py-2 text-[10px] font-semibold text-[var(--color-text-secondary)] sm:col-span-1 sm:w-auto">
          <option>Identity document</option>
          <option>Employment document</option>
          <option>Education document</option>
          <option>Other</option>
        </select>
        <label className="col-span-2 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[var(--color-primary)] px-3 py-2.5 text-xs font-bold text-white sm:col-span-1 sm:w-auto">
          <Upload size={13} />
          Upload
          <input type="file" accept="application/pdf,image/png,image/jpeg,image/webp" onChange={upload} className="sr-only" />
        </label>
      </div>
    </div>
    <p className="mb-3 text-[10px] text-[var(--color-text-muted)]">PDF or image files up to 1 MB each are stored in this browser workspace.</p>
    {error && <p role="alert" className="mb-3 rounded-lg bg-[var(--color-danger-bg)] px-3 py-2 text-xs text-[var(--color-danger)]">{error}</p>}{message && <p role="status" className="mb-3 text-xs text-[var(--color-success)]">{message}</p>}
    {documents.length ? <div className="space-y-2">{documents.map((document) => <div key={document.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-3 py-2.5"><div className="flex min-w-0 items-center gap-2.5"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--color-surface)] text-[var(--color-accent-dark)]"><FileText size={16} /></span><div className="min-w-0"><p className="truncate text-xs font-semibold text-[var(--color-text-primary)]">{document.name}</p><p className="mt-0.5 text-[10px] text-[var(--color-text-muted)]">{document.category} · {formatSize(document.size)} · {displayDate(document.uploadedAt)}</p></div></div><div className="flex items-center gap-2"><span className="rounded-full bg-[var(--color-warning-bg)] px-2.5 py-1 text-[9px] font-bold text-[var(--color-warning)]">{document.reviewStatus || "Awaiting review"}</span><div className="flex items-center gap-1.5"><a href={document.dataUrl} download={document.name} aria-label={`Download ${document.name}`} className="rounded-lg p-2 text-[var(--color-accent-dark)] hover:bg-[var(--color-surface)]"><Download size={15} /></a><button type="button" onClick={() => remove(document.id)} aria-label={`Remove ${document.name}`} className="rounded-lg p-2 text-[var(--color-danger)] hover:bg-[var(--color-danger-bg)]"><X size={15} /></button></div></div></div>)}</div> : <p className="rounded-xl bg-[var(--color-surface-secondary)] px-3 py-4 text-xs text-[var(--color-text-muted)]">You have not uploaded any documents yet.</p>}
  </section>;
}
