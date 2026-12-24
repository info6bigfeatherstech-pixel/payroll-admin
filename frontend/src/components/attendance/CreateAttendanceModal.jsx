import { useState } from "react";
import { AlertCircle, CalendarCheck, Clock3, MessageSquareText, UserRound, X } from "lucide-react";
import { attendanceStatuses } from "../../data/attendanceData";

const formatTime = (value) => {
  if (!value) return "--";
  const [hours, minutes] = value.split(":").map(Number);
  const period = hours >= 12 ? "PM" : "AM";
  const hour12 = hours % 12 || 12;
  return `${String(hour12).padStart(2, "0")}:${String(minutes).padStart(2, "0")} ${period}`;
};

const calculateWorkingHours = (checkIn, checkOut) => {
  if (!checkIn || !checkOut) return "--";
  const [inHours, inMinutes] = checkIn.split(":").map(Number);
  const [outHours, outMinutes] = checkOut.split(":").map(Number);
  const duration = outHours * 60 + outMinutes - (inHours * 60 + inMinutes);
  return `${Math.floor(duration / 60)}h ${String(duration % 60).padStart(2, "0")}m`;
};

function CreateAttendanceModal({ employees, attendanceRecords, selectedDate, onClose, onSave }) {
  const [employeeId, setEmployeeId] = useState("");
  const [date, setDate] = useState(selectedDate);
  const [status, setStatus] = useState("Present");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    setError("");

    const employee = employees.find((item) => item.employeeId === employeeId);
    if (!employee) {
      setError("Select an employee.");
      return;
    }
    if (attendanceRecords.some((record) => record.employeeId === employee.employeeId && record.date === date)) {
      setError("An attendance record already exists for this employee on that date.");
      return;
    }
    if ((status === "Present" || status === "Late") && !checkIn) {
      setError("Check-in time is required for present or late attendance.");
      return;
    }
    if (checkOut && !checkIn) {
      setError("Add a check-in time before setting a check-out time.");
      return;
    }
    if (checkIn && checkOut && checkOut <= checkIn) {
      setError("Check-out time must be later than check-in time.");
      return;
    }
    if (!reason.trim()) {
      setError("Enter a reason for this manual attendance entry.");
      return;
    }

    const usesTimes = status === "Present" || status === "Late";
    onSave({
      id: `MAN-${employee.employeeId}-${date}-${Date.now()}`,
      employeeId: employee.employeeId,
      name: employee.name,
      department: employee.department || "",
      date,
      checkIn: usesTimes ? formatTime(checkIn) : "--",
      checkOut: usesTimes ? formatTime(checkOut) : "--",
      workingHours: usesTimes ? calculateWorkingHours(checkIn, checkOut) : "--",
      status,
      method: "Manual",
      correctionReason: reason.trim(),
      createdAt: new Date().toISOString(),
    });
  };

  const inputClass = "mt-1.5 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-3.5 py-3 text-sm text-[var(--color-text-primary)] outline-none transition focus:border-[var(--color-accent-dark)] focus:ring-4 focus:ring-[var(--color-accent)]/15";
  const labelClass = "block text-xs font-semibold text-[var(--color-text-secondary)]";

  return (
    <div
      className="fixed inset-0 z-[100000] flex min-h-screen items-center justify-center overflow-y-auto bg-[var(--color-overlay)] p-3 backdrop-blur-xl sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section role="dialog" aria-modal="true" aria-labelledby="manual-attendance-title" className="my-auto w-full max-w-xl overflow-hidden rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-2xl">
        <header className="flex items-center justify-between gap-4 bg-[var(--color-primary)] px-5 py-4 text-white sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-accent)] text-[var(--color-primary)]">
              <CalendarCheck size={20} />
            </span>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-accent)]">Attendance</p>
              <h2 id="manual-attendance-title" className="text-lg font-bold">Add Manual Entry</h2>
            </div>
          </div>
          <button type="button" onClick={onClose} aria-label="Close manual attendance form" className="rounded-xl border border-white/15 bg-white/10 p-2 text-white transition hover:bg-white/20">
            <X size={18} />
          </button>
        </header>

        <form onSubmit={handleSubmit}>
          <div className="space-y-4 p-5 sm:p-6">
            {error && (
              <p role="alert" className="flex items-start gap-2 rounded-xl bg-[var(--color-danger-bg)] px-3 py-2.5 text-xs text-[var(--color-danger)]">
                <AlertCircle size={15} className="mt-0.5 shrink-0" />
                {error}
              </p>
            )}

            <label className={labelClass}>
              Employee
              <span className="relative mt-1.5 block">
                <UserRound size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" />
                <select required value={employeeId} onChange={(event) => setEmployeeId(event.target.value)} className={`${inputClass} appearance-none pl-10`}>
                  <option value="">Select employee</option>
                  {employees.map((employee) => (
                    <option key={employee.employeeId} value={employee.employeeId}>
                      {employee.name} ({employee.employeeId})
                    </option>
                  ))}
                </select>
              </span>
            </label>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className={labelClass}>
                Attendance date
                <input required type="date" value={date} onChange={(event) => setDate(event.target.value)} className={inputClass} />
              </label>
              <label className={labelClass}>
                Status
                <select value={status} onChange={(event) => setStatus(event.target.value)} className={inputClass}>
                  {attendanceStatuses.map((item) => <option key={item}>{item}</option>)}
                </select>
              </label>
            </div>

            {(status === "Present" || status === "Late") && (
              <div className="grid gap-4 sm:grid-cols-2">
                <label className={labelClass}>
                  Check-in time
                  <span className="relative mt-1.5 block">
                    <Clock3 size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--color-success)]" />
                    <input required type="time" value={checkIn} onChange={(event) => setCheckIn(event.target.value)} className={`${inputClass} pl-10`} />
                  </span>
                </label>
                <label className={labelClass}>
                  Check-out time (optional)
                  <span className="relative mt-1.5 block">
                    <Clock3 size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--color-warning)]" />
                    <input type="time" value={checkOut} onChange={(event) => setCheckOut(event.target.value)} className={`${inputClass} pl-10`} />
                  </span>
                </label>
              </div>
            )}

            <label className={labelClass}>
              Reason for manual entry
              <span className="relative mt-1.5 block">
                <MessageSquareText size={15} className="pointer-events-none absolute left-3.5 top-3.5 text-[var(--color-text-muted)]" />
                <textarea required maxLength={500} rows={3} value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Explain why this attendance record is being added" className={`${inputClass} resize-y pl-10`} />
              </span>
            </label>
          </div>

          <footer className="flex justify-end gap-2 border-t border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-5 py-4 sm:px-6">
            <button type="button" onClick={onClose} className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2.5 text-xs font-semibold text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)]">
              Cancel
            </button>
            <button type="submit" className="rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-xs font-semibold text-[var(--color-accent)] shadow-sm hover:bg-[var(--color-primary-hover)]">
              Add Attendance
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}

export default CreateAttendanceModal;
