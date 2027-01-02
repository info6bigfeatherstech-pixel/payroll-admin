import { useState } from "react";
import { CalendarDays, Clock3, Timer } from "lucide-react";
import { duration, leaveDays } from "../../services/attendanceRecords";
import "./AttendanceDetails.css";

function Metrics({ values }) {
  return <dl className="log-metrics">
    {Object.entries(values).map(([label, value]) => (
      <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
    ))}
  </dl>;
}

export default function MonthCard({ embedded = false, employee, initials, picker, summary, calendar, history, timezone }) {
  const [list, setList] = useState(false);
  return <div className="attendance-log month-card">
    <section className="log-panel">
      {embedded ? <div className="employee-month-controls">
        {picker}
        <span className="log-status">{summary?.totalDays ?? 0} records</span>
      </div> : <>
      <div className="log-person">
        <span className="log-avatar">{initials}</span>
        <div>
          <h3>{employee.name}</h3>
          <p className="log-sub">{[employee.employeeId, employee.department].filter(Boolean).join(" / ")}</p>
        </div>
        <span className="log-status">{summary?.totalDays ?? 0} records</span>
      </div>
      <div className="month-picker">{picker}</div>
      </>}
      {summary && <Metrics values={{
        Present: summary.presentDays, Absent: summary.counts.ABSENT,
        "Leave days": leaveDays(summary), "Late days": summary.lateDays,
      }} />}
    </section>
    <section className="log-panel">
      <div className="month-switch" role="group" aria-label="Attendance view">
        <button type="button" aria-pressed={!list} onClick={() => setList(false)}>
          <CalendarDays size={16}/> Calendar
        </button>
        <button type="button" aria-pressed={list} onClick={() => setList(true)}>
          <Clock3 size={16}/> History
        </button>
      </div>
      <div hidden={list} aria-label="Attendance calendar" role="region">{calendar}</div>
      <div hidden={!list} aria-label="Attendance history" role="region" className="max-h-80 overflow-y-auto">{history}</div>
    </section>
    {summary && <section className="log-panel">
      <div className="log-heading">
        <h3><Timer size={17}/>Time summary</h3>
        <span>{summary.pendingDays} pending</span>
      </div>
      <Metrics values={{
        Worked: duration(summary.workedMinutes), "Late min": summary.lateMinutes,
        "Holiday (H)": summary.counts.HOLIDAY ?? 0, "Half days": summary.counts.HALF_DAY, "Short days": summary.counts.SHORT_DAY ?? 0,
      }}/>
      <p className="log-note">{summary.finalizedDays} finalized days · {timezone}</p>
      <small>Worked time and lateness include finalized days only.</small>
    </section>}
  </div>;
}
