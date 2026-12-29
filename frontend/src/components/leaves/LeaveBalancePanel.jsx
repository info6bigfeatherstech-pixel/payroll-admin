import BalanceCard from "./BalanceCard";
import { WalletCards } from "lucide-react";
import { useLeaveBalancesQuery } from "../../services/leaveApi";
import { field } from "../DirectoryDialog";

export default function LeaveBalancePanel({ userId, year, onYearChange, types }) {
  const valid = Number.isInteger(Number(year)) && year >= 2000 && year <= 2100;
  const { currentData, isFetching, error, refetch } = useLeaveBalancesQuery(
    { own: true, userId, year: Number(year) }, { skip: !valid, refetchOnMountOrArgChange: true },
  );
  const rows = currentData?.balances || [];
  const missing = types.filter(t => t.isActive && t.isPaid && !rows.some(b => b.leaveType.id === t.id));

  return <section className="space-y-4 rounded-3xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
    <header className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 className="directory-title"><WalletCards /> My balances</h2>
        <p className="text-sm text-[var(--color-text-secondary)]">Available days exclude used and pending leave.</p>
      </div>
      <label className="text-xs font-semibold">Calendar year
        <input type="number" min="2000" max="2100" className={field} value={year} onChange={e => onYearChange(e.target.value)} />
      </label>
    </header>
    {!valid ? <p role="alert">Enter a year from 2000 to 2100.</p>
      : error ? <p role="alert">{error.message} <button className="underline" onClick={refetch}>Retry</button></p>
      : isFetching || !currentData ? <p role="status">Loading balances...</p>
      : <>
        {!rows.length && <p>No paid leave allocated for {year}.</p>}
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,19rem),1fr))] gap-4">
          {rows.map(b => <BalanceCard key={b.leaveType.id} type={b.leaveType} balance={b} />)}
        </div>
        {missing.length > 0 && <p className="text-sm">No allocation for {missing.map(t => t.name).join(", ")}. Contact HR to request an allocation.</p>}
      </>}
  </section>;
}
