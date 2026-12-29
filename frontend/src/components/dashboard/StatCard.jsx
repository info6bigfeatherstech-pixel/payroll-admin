import {
  Users,
  UserCheck,
  UserX,
  CalendarClock,
  ArrowUpRight,
} from "lucide-react";
import { Link } from "react-router-dom";

const iconMap = {
  blue: Users,
  green: UserCheck,
  red: UserX,
  purple: CalendarClock,
};

const colorMap = {
  blue: {
    bg: "bg-[var(--color-accent-light)]",
    text: "text-[var(--color-accent-dark)]",
    glow: "bg-[var(--color-accent)]",
    card: "bg-[var(--color-surface)]",
    border: "hover:border-[var(--color-border-hover)]",
  },
  green: {
    bg: "bg-[var(--color-success-bg)]",
    text: "text-[var(--color-success)]",
    glow: "bg-[var(--color-success)]",
    card: "bg-[var(--color-surface)]",
    border: "hover:border-[var(--color-success)]",
  },
  red: {
    bg: "bg-[var(--color-danger-bg)]",
    text: "text-[var(--color-danger)]",
    glow: "bg-[var(--color-danger)]",
    card: "bg-[var(--color-surface)]",
    border: "hover:border-[var(--color-danger)]",
  },
  purple: {
    bg: "bg-[var(--color-info-bg)]",
    text: "text-[var(--color-info)]",
    glow: "bg-[var(--color-info)]",
    card: "bg-[var(--color-surface)]",
    border: "hover:border-[var(--color-info)]",
  },
};

function StatCard({ stat }) {
  const Icon = iconMap[stat.color] || Users;
  const colors = colorMap[stat.color] || colorMap.blue;

  return (
    <Link
      to={stat.href || "/employees"}
      aria-label={`${stat.title}: ${stat.value}. ${stat.change}`}
      className={`group relative block overflow-hidden rounded-2xl border border-[var(--color-border)] ${colors.card} p-3 sm:p-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md hover:shadow-black/5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--color-accent)]/25 ${colors.border}`}
    >
      {/* Decorative Background */}
      <div
        className={`pointer-events-none absolute -right-9 -top-9 h-28 w-28 rounded-full opacity-20 blur-2xl transition-all duration-300 group-hover:opacity-40 ${colors.glow}`}
      />

      <div className="lg:hidden relative flex items-start justify-between">

        {/* Icon */}
        <div
          className={`flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-xl ${colors.bg} ${colors.text} transition-transform duration-300 group-hover:scale-105`}
        >
          <Icon size={20} strokeWidth={1.9} />
        </div>

        {/* Growth Indicator */}
        <div className="flex items-center gap-1 rounded-full bg-[var(--color-success-bg)] px-2.5 py-1.5 text-[11px] font-semibold text-[var(--color-success)]">
          <ArrowUpRight size={13} />
          {stat.change}
        </div>

      </div>

      {/* Statistics */}
      <div className="stat-content relative mt-2 sm:mt-5">

        <p className="stat-label text-[13px] font-medium text-[var(--color-text-secondary)]">
          {stat.title}
        </p>

        <div className="mt-1 flex items-end justify-between gap-2">

          <h3 className="text-lg font-semibold tracking-tight sm:text-2xl text-[var(--color-text-primary)]">
            {stat.value}
          </h3>

          <div className="mb-1 flex h-8 w-8 lg:mb-0 lg:size-6 items-center justify-center rounded-xl bg-[var(--color-surface-secondary)] text-[var(--color-text-muted)] transition-all duration-200 group-hover:bg-[var(--color-primary)] group-hover:text-[var(--color-accent)]">
            <ArrowUpRight size={17} />
          </div>

        </div>

        <p title={stat.description} className="stat-detail mt-2 hidden text-[11px] sm:block leading-5 text-[var(--color-text-muted)]">
          {stat.description}
        </p>

      </div>

      {/* Bottom Accent */}
      <div
        className={`absolute bottom-0 left-0 h-0.5 w-0 transition-all duration-300 group-hover:w-full ${colors.glow}`}
      />
    </Link>
  );
}

export default StatCard;
