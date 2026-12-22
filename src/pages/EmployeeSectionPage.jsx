import { CalendarRange, ListTodo, UserRound, UsersRound } from "lucide-react";
import { useLocation } from "react-router-dom";

const sections = {
  "/employee/profile": { title: "My Profile", subtitle: "Your personal and work information", icon: UserRound },
  "/employee/tasks": { title: "My Tasks", subtitle: "Tasks assigned to you and their progress", icon: ListTodo },
  "/employee/team": { title: "My Team", subtitle: "Your teammates and reporting structure", icon: UsersRound },
  "/employee/self-history": { title: "Self History", subtitle: "Your attendance, leave, and work history", icon: CalendarRange },
};

export default function EmployeeSectionPage() {
  const { pathname } = useLocation();
  const section = sections[pathname] || sections["/employee/profile"];
  const Icon = section.icon;
  return <div className="space-y-5">
    <section className="relative overflow-hidden rounded-[24px] border border-[var(--color-border)] bg-gradient-to-br from-[var(--color-surface)] via-[var(--color-surface-secondary)] to-[var(--color-accent-light)] p-5 shadow-sm sm:p-7">
      <div className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full border-[28px] border-[var(--color-accent)]/10" />
      <div className="relative flex items-center gap-4"><span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--color-primary)] text-[var(--color-accent)]"><Icon size={21} /></span><div><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--color-accent-dark)]">Employee workspace</p><h1 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--color-text-primary)] sm:text-3xl">{section.title}</h1><p className="mt-1 text-xs text-[var(--color-text-secondary)]">{section.subtitle}</p></div></div>
    </section>
    <section className="rounded-2xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-12 text-center shadow-sm"><span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--color-accent-light)] text-[var(--color-accent-dark)]"><Icon size={21} /></span><h2 className="mt-4 text-sm font-bold text-[var(--color-text-primary)]">{section.title} section</h2><p className="mx-auto mt-2 max-w-md text-xs leading-5 text-[var(--color-text-muted)]">This page is ready. We can build its features here one section at a time.</p></section>
  </div>;
}
