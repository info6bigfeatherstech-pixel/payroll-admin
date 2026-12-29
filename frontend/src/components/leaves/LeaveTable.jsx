const badges = {
  PENDING: "bg-amber-50 text-amber-800",
  APPROVED: "bg-emerald-50 text-emerald-800",
  REJECTED: "bg-red-50 text-red-800",
  CANCELLED: "bg-slate-100 text-slate-700",
};

export default function LeaveTable({ rows, onOpen }) {
  if (!rows.length) return <p className="py-10 text-center text-sm">No leave requests match these filters.</p>;
  return <div className="overflow-x-auto">
    <table className="w-full whitespace-nowrap text-left text-sm">
      <thead className="bg-[var(--color-surface-secondary)] text-xs">
        <tr>{["Employee", "Leave type", "Dates", "Days", "Status", ...(onOpen ? ["Details"] : [])].map(h => <th className="p-3" key={h}>{h}</th>)}</tr>
      </thead>
      <tbody>{rows.map(row => <tr key={row.id} className="border-b border-[var(--color-border)]">
        <td className="p-3 font-semibold">{row.employee.fullName}
          <p className="text-xs font-normal">{row.employee.employeeCode} / {row.employee.department?.name || "Unassigned"}</p></td>
        <td className="p-3">{row.leaveType.name}</td>
        <td className="p-3">{row.from}{row.to !== row.from && " to " + row.to}
          {row.dayPart !== "FULL" && <p className="text-xs capitalize">{row.dayPart.toLowerCase().replace("_", " ")}</p>}</td>
        <td className="p-3">{row.days}</td>
        <td className="p-3"><span className={"rounded-full px-3 py-1 text-xs font-semibold capitalize " + badges[row.status]}>{row.status.toLowerCase()}</span></td>
        {onOpen && <td className="p-3"><button className="font-semibold underline underline-offset-4" onClick={() => onOpen(row.id)}>
          {row.status === "PENDING" ? "Review" : "View"}</button></td>}
      </tr>)}</tbody>
    </table>
  </div>;
}
