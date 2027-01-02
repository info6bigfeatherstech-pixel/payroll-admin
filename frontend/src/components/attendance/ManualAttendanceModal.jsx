import { useState } from "react";

import {
  X,
  UserRound,
  CalendarCheck,
  Clock3,
  MessageSquareText,
  AlertCircle,
  Save,
  Fingerprint,
} from "lucide-react";

const SectionHeading = ({ icon: Icon, title, description }) => (
  <div className="mb-5 flex items-center gap-3">
    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-accent-light)] text-[var(--color-accent-dark)]">
      <Icon size={19} />
    </div>

    <div>
      <h3 className="text-sm font-bold text-[var(--color-text-primary)]">
        {title}
      </h3>

      <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
        {description}
      </p>
    </div>
  </div>
);

function initialAttendance(employee) {
  return {
    status: employee?.status ?? "Present",
    checkIn: employee?.checkIn === "--" ? "" : employee?.checkIn ?? "",
    checkOut: employee?.checkOut === "--" ? "" : employee?.checkOut ?? "",
    reason: "",
  };
}

function ManualAttendanceModal({ employee, onClose, onSave }) {
  const [previous, setPrevious] = useState(employee);
  const [form, setForm] = useState(() => initialAttendance(employee));

  if (previous !== employee) {
    setPrevious(employee);
    if (employee) setForm(initialAttendance(employee));
  }

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!form.reason.trim()) {
      return;
    }

    onSave({
      ...employee,
      status: form.status,
      checkIn:
        form.status === "Absent" || form.status === "On Leave"
          ? "--"
          : form.checkIn || "--",
      checkOut:
        form.status === "Absent" || form.status === "On Leave"
          ? "--"
          : form.checkOut || "--",
      workingHours: "--",
      method: "Manual",
      correctionReason: form.reason.trim(),
    });
  };

  const updateField = (field, value) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const statusStyles = {
    Present:
      "bg-[var(--color-success-bg)] text-[var(--color-success)]",
    Absent:
      "bg-[var(--color-danger-bg)] text-[var(--color-danger)]",
    Late:
      "bg-[var(--color-warning-bg)] text-[var(--color-warning)]",
    "On Leave":
      "bg-[var(--color-info-bg)] text-[var(--color-info)]",
  };

  const inputClass =
    "w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-4 py-3 pl-11 text-sm font-medium text-[var(--color-text-primary)] outline-none transition-all placeholder:font-normal placeholder:text-[var(--color-text-muted)] hover:border-[var(--color-border-hover)] focus:border-[var(--color-accent-dark)] focus:bg-[var(--color-surface)] focus:ring-4 focus:ring-[var(--color-accent)]/15";

  const labelClass =
    "block text-sm font-semibold text-[var(--color-text-secondary)]";

  const iconClass =
    "pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-text-light)]";

  return (
    <div
      className="form-overlay fixed inset-0 z-[100000] flex w-full items-center justify-center overflow-y-auto bg-[var(--color-overlay)] p-3 backdrop-blur-xl sm:p-5"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[94vh] w-full max-w-3xl flex-col overflow-hidden rounded-[26px] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-2xl">

        {/* Header */}
        <div className="relative shrink-0 overflow-hidden bg-[var(--color-primary)] px-6 py-6 sm:px-8">
          <div className="absolute -right-10 -top-16 h-48 w-48 rounded-full border-[28px] border-white/[0.04]" />

          <div className="absolute -bottom-24 right-32 h-44 w-44 rounded-full bg-[var(--color-accent)]/10 blur-2xl" />

          <div className="relative flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--color-accent)] text-[var(--color-primary)]">
                <CalendarCheck size={23} />
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-accent)]">
                  Attendance Management
                </p>

                <h2 className="mt-1 text-xl font-bold text-white sm:text-2xl">
                  Correct Attendance
                </h2>

                <p className="mt-1 text-xs text-white/70">
                  Update and manage employee attendance information.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="shrink-0 rounded-xl border border-white/10 bg-white/10 p-2.5 text-white transition hover:rotate-90 hover:bg-white/20"
              aria-label="Close form"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-8 overflow-y-auto px-6 py-7 sm:px-8">

            {/* Employee Information */}
            <section>
              <SectionHeading
                icon={UserRound}
                title="Employee Information"
                description="Employee details for attendance correction"
              />

              <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex min-w-0 items-center gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--color-surface)] text-[var(--color-accent-dark)] shadow-sm">
                      <UserRound size={23} />
                    </div>

                    <div className="min-w-0">
                      <h4 className="truncate text-sm font-bold text-[var(--color-text-primary)]">
                        {employee?.name}
                      </h4>

                      <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
                        {employee?.employeeId}
                      </p>

                      <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                        {employee?.department}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-xs font-semibold text-[var(--color-text-secondary)]">
                    <Fingerprint size={15} className="text-[var(--color-accent-dark)]" />
                    Employee Record
                  </div>
                </div>
              </div>
            </section>

            <div className="border-t border-[var(--color-border)]" />

            {/* Attendance Status */}
            <section>
              <SectionHeading
                icon={CalendarCheck}
                title="Attendance Status"
                description="Select the correct attendance status"
              />

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <label className={labelClass}>
                  Attendance Status

                  <div className="relative mt-2">
                    <CalendarCheck size={17} className={iconClass} />

                    <select
                      value={form.status}
                      onChange={(e) => updateField("status", e.target.value)}
                      className={`${inputClass} appearance-none`}
                    >
                      <option value="Present">Present</option>
                      <option value="Absent">Absent</option>
                      <option value="Late">Late</option>
                      <option value="On Leave">On Leave</option>
                    </select>

                    <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs text-[var(--color-text-muted)]">
                      ▼
                    </span>
                  </div>
                </label>

                <div className="flex flex-col justify-end">
                  <p className={labelClass}>Selected Status</p>

                  <div className="mt-2 flex min-h-[48px] items-center justify-between rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-4 py-3">
                    <span className="text-xs font-medium text-[var(--color-text-secondary)]">
                      Current Selection
                    </span>

                    <span
                      className={`rounded-full px-3 py-1.5 text-xs font-bold ${statusStyles[form.status]}`}
                    >
                      {form.status}
                    </span>
                  </div>
                </div>
              </div>
            </section>

            {/* Working Time */}
            {form.status !== "Absent" && form.status !== "On Leave" && (
              <>
                <div className="border-t border-[var(--color-border)]" />

                <section>
                  <SectionHeading
                    icon={Clock3}
                    title="Working Time"
                    description="Update employee check-in and check-out time"
                  />

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <label className={labelClass}>
                      Check In Time

                      <div className="relative mt-2">
                        <Clock3
                          size={17}
                          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-success)]"
                        />

                        <input
                          type="time"
                          value={form.checkIn}
                          onChange={(e) =>
                            updateField("checkIn", e.target.value)
                          }
                          className={inputClass}
                        />
                      </div>
                    </label>

                    <label className={labelClass}>
                      Check Out Time

                      <div className="relative mt-2">
                        <Clock3
                          size={17}
                          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-warning)]"
                        />

                        <input
                          type="time"
                          value={form.checkOut}
                          onChange={(e) =>
                            updateField("checkOut", e.target.value)
                          }
                          className={inputClass}
                        />
                      </div>
                    </label>
                  </div>
                </section>
              </>
            )}

            <div className="border-t border-[var(--color-border)]" />

            {/* Correction Details */}
            <section>
              <SectionHeading
                icon={MessageSquareText}
                title="Correction Details"
                description="Provide a reason for modifying this attendance record"
              />

              <label className={labelClass}>
                Reason for Correction
                <span className="ml-1 text-[var(--color-danger)]">*</span>

                <div className="relative mt-2">
                  <MessageSquareText
                    size={17}
                    className="absolute left-4 top-4 text-[var(--color-text-light)]"
                  />

                  <textarea
                    value={form.reason}
                    onChange={(e) => updateField("reason", e.target.value)}
                    placeholder="Explain why this attendance record is being corrected..."
                    rows={4}
                    className={`${inputClass} resize-none`}
                    required
                  />
                </div>
              </label>
            </section>

            {/* Important Notice */}
            <div className="flex items-start gap-3 rounded-xl border border-[var(--color-warning)]/25 bg-[var(--color-warning-bg)] p-4">
              <AlertCircle
                size={19}
                className="mt-0.5 shrink-0 text-[var(--color-warning)]"
              />

              <div>
                <p className="text-xs font-bold text-[var(--color-text-primary)]">
                  Important Notice
                </p>

                <p className="mt-1 text-xs leading-5 text-[var(--color-text-secondary)]">
                  Manual attendance changes should be logged with the
                  administrator identity, timestamp, and correction reason
                  in the production system.
                </p>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex shrink-0 flex-col-reverse gap-3 border-t border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-6 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <p className="text-xs text-[var(--color-text-muted)]">
              <span className="text-[var(--color-danger)]">*</span> Required field
            </p>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-2.5 text-sm font-semibold text-[var(--color-text-secondary)] transition hover:border-[var(--color-border-hover)] hover:bg-[var(--color-surface-hover)]"
              >
                Cancel
              </button>

              <button
                type="submit"
                className="flex items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-6 py-2.5 text-sm font-semibold text-[var(--color-accent)] shadow-md transition hover:-translate-y-0.5 hover:bg-[var(--color-primary-hover)] hover:shadow-lg active:translate-y-0"
              >
                <Save size={16} />
                Save Correction
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ManualAttendanceModal;
