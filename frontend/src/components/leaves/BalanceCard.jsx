import { balanceDays } from "../../services/leaveAllocation";
import { CalendarPlus, PencilLine } from "lucide-react";
import { action } from "../DirectoryDialog";

export default function BalanceCard({ type, balance, disabled, onEdit }) {
  const { allocated = 0, used = 0, pending = 0, available = 0 } = balance ?? {};
  const EditIcon = balance ? PencilLine : CalendarPlus;
  return <article className="flex min-w-0 flex-col rounded-2xl border border-[var(--color-border)] bg-white p-5 shadow-sm [overflow-wrap:anywhere]">
    <header className="flex items-center gap-3">
      {type.code && <span className="grid min-h-10 min-w-10 max-w-24 place-items-center rounded-xl bg-[var(--color-accent-light)] px-2 text-sm font-bold text-[var(--color-accent-dark)]">{type.code}</span>}
      <h3 className="text-base font-bold">{type.name}</h3>
    </header>
    <div className="mt-auto pt-5">
      <p className="flex flex-wrap items-baseline gap-2 text-sm text-[var(--color-text-secondary)]">
        <strong className={"text-3xl tabular-nums " + (available > 0 ? "text-emerald-700" : "text-[var(--color-text-primary)]")}>{balanceDays(available)}</strong>
        {Number(available) === 1 ? "day available" : "days available"}
      </p>
      <div aria-hidden="true" className="mt-3 flex h-2 overflow-hidden rounded-full bg-slate-100">
        {allocated > 0 && <>
          <span className="bg-slate-700" style={{ flex: Math.max(0, used) }} />
          <span className="bg-amber-400" style={{ flex: Math.max(0, pending) }} />
          <span className="bg-emerald-500" style={{ flex: Math.max(0, available) }} />
        </>}
      </div>
      <dl className="my-5 grid grid-cols-3 gap-2 text-xs text-[var(--color-text-secondary)]">
        {[["Allocated", allocated], ["Used", used, "bg-slate-700"], ["Pending", pending, "bg-amber-400"]].map(([label, value, color]) =>
          <div key={label}>
            <dt>{color && <span className={"mr-1 inline-block size-2 rounded-full " + color} />}{label}</dt>
            <dd className="mt-1 text-lg font-bold tabular-nums text-[var(--color-text-primary)]">{balanceDays(value)}</dd>
          </div>)}
      </dl>
      {onEdit && type.isActive && type.isPaid && <button className={action + " flex min-h-11 w-full items-center justify-center gap-2"} disabled={disabled} onClick={onEdit}>
        <EditIcon size={16} aria-hidden="true" />{balance ? "Update allocation" : "Allocate days"}<span className="sr-only"> for {type.name}</span>
      </button>}
      {type.isActive === false && <p className="min-h-11 text-sm text-slate-500">Inactive leave type</p>}
    </div>
  </article>;
}
