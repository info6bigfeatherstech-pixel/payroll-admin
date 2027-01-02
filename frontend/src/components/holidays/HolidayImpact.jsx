const labels = {
  attendanceDaysUpdated: "Attendance days updated",
  leaveRequestsAdjusted: "Leave requests adjusted",
  leaveRequestsCancelled: "Leave requests cancelled",
};

export default function HolidayImpact({ impact }) {
  if (!impact) return null;
  return <>
    <div className="flex flex-wrap gap-x-6">
      {Object.entries(labels).map(([key, label]) => Number.isFinite(impact[key]) &&
        <span key={key}>{label}: {impact[key]}</span>)}
    </div>
    {Array.isArray(impact.leaveChanges) && impact.leaveChanges.length > 0 &&
      <details className="mt-2"><summary className="cursor-pointer">Leave changes</summary>
        <ul className="max-h-48 overflow-auto">{impact.leaveChanges.map(change =>
          <li key={change.leaveRequestId} className="py-1">
            {change.employeeName} · {change.leaveTypeCode} · {change.from} – {change.to} · {change.status}
            {change.previousDays != null && change.days != null && <> · {change.previousDays} → {change.days} days</>}
            {change.balanceChange != null && <> · Balance change: {change.balanceChange}</>}
          </li>)}</ul>
      </details>}
  </>;
}
