import { CircleOff } from "lucide-react";

export default function Unavailable({ title, children }) {
  return <section className="page-hero page-hero-custom rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-sm sm:p-8">
    <div className="flex items-center gap-3">
      <span className="rounded-xl bg-[var(--color-accent-light)] p-3 text-[var(--color-accent-dark)]"><CircleOff size={20} /></span>
      <h1 className="text-xl font-bold tracking-tight text-[var(--color-text-primary)]">{title}</h1>
    </div>
    <p role="status" className="mt-4 text-sm text-[var(--color-text-secondary)]">{children || "This service is currently unavailable. Records cannot be viewed or saved here."}</p>
  </section>;
}
