import { useEffect, useState } from "react";

import {
  X,
  ShieldCheck,
  UserRound,
  CalendarCheck,
  Clock3,
  MessageSquareText,
  AlertCircle,
  Save,
  Fingerprint,
} from "lucide-react";

function ManualAttendanceModal({ employee, onClose, onSave }) {
  const [form, setForm] = useState({
    status: "Present",
    checkIn: "",
    checkOut: "",
    reason: "",
  });

  useEffect(() => {
    if (employee) {
      setForm({
        status: employee.status,
        checkIn: employee.checkIn === "--" ? "" : employee.checkIn,
        checkOut: employee.checkOut === "--" ? "" : employee.checkOut,
        reason: "",
      });
    }
  }, [employee]);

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
    Present: "bg-emerald-50 text-emerald-700",
    Absent: "bg-rose-50 text-rose-700",
    Late: "bg-amber-50 text-amber-700",
    "On Leave": "bg-purple-50 text-purple-700",
  };

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-primary focus:bg-white focus:ring-2 focus:ring-blue-100";

  return (
    <div className="fixed inset-0 z-[9999] flex h-screen w-screen items-center justify-center overflow-y-auto bg-slate-950/50 p-3 backdrop-blur-md sm:p-5">

      <div className="my-auto max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-white/50 bg-white shadow-2xl">

        {/* Modal Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-5 py-5 sm:px-6">

          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-primary">
              <CalendarCheck size={21} />
            </div>

            <div>
              <h2 className="text-lg font-bold text-slate-800">
                Correct Attendance
              </h2>

              <p className="mt-1 text-xs text-slate-400">
                Update employee attendance information
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={19} />
          </button>

        </div>

        <form onSubmit={handleSubmit} className="space-y-6 p-5 sm:p-6">

          {/* Employee Information */}
          <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-4">

            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-primary shadow-sm">
                <UserRound size={21} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-slate-800">
                  {employee?.name}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  {employee?.employeeId} · {employee?.department}
                </p>
              </div>

              <span className="hidden items-center gap-1.5 rounded-lg bg-white px-3 py-2 text-xs font-semibold text-slate-500 shadow-sm sm:flex">
                <Fingerprint size={14} />
                Employee
              </span>
            </div>

          </div>

          {/* Attendance Status */}
          <div className="space-y-3">

            <div className="flex items-center gap-2">
              <CalendarCheck size={17} className="text-primary" />

              <h3 className="text-sm font-bold text-slate-800">
                Attendance Status
              </h3>
            </div>

            <label className="block text-xs font-semibold text-slate-500">
              Select Status

              <select
                value={form.status}
                onChange={(e) => updateField("status", e.target.value)}
                className={`${inputClass} mt-2 font-medium`}
              >
                <option value="Present">Present</option>
                <option value="Absent">Absent</option>
                <option value="Late">Late</option>
                <option value="On Leave">On Leave</option>
              </select>
            </label>

            <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-white px-4 py-3">
              <span className="text-xs font-semibold text-slate-500">
                Selected Status
              </span>

              <span
                className={`rounded-full px-3 py-1.5 text-xs font-bold ${statusStyles[form.status]}`}
              >
                {form.status}
              </span>
            </div>

          </div>

          {/* Time Information */}
          {form.status !== "Absent" && form.status !== "On Leave" && (
            <div className="space-y-3">

              <div className="flex items-center gap-2">
                <Clock3 size={17} className="text-primary" />

                <h3 className="text-sm font-bold text-slate-800">
                  Working Time
                </h3>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                <label className="block text-xs font-semibold text-slate-500">
                  Check In

                  <div className="relative mt-2">
                    <Clock3
                      size={16}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-emerald-500"
                    />

                    <input
                      type="time"
                      value={form.checkIn}
                      onChange={(e) =>
                        updateField("checkIn", e.target.value)
                      }
                      className={`${inputClass} pl-10`}
                    />
                  </div>
                </label>

                <label className="block text-xs font-semibold text-slate-500">
                  Check Out

                  <div className="relative mt-2">
                    <Clock3
                      size={16}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-orange-500"
                    />

                    <input
                      type="time"
                      value={form.checkOut}
                      onChange={(e) =>
                        updateField("checkOut", e.target.value)
                      }
                      className={`${inputClass} pl-10`}
                    />
                  </div>
                </label>

              </div>
            </div>
          )}

          {/* Correction Reason */}
          <div className="space-y-3">

            <div className="flex items-center gap-2">
              <MessageSquareText size={17} className="text-primary" />

              <h3 className="text-sm font-bold text-slate-800">
                Correction Details
              </h3>
            </div>

            <label className="block text-xs font-semibold text-slate-500">
              Reason for Correction
              <span className="ml-1 text-rose-500">*</span>

              <textarea
                value={form.reason}
                onChange={(e) => updateField("reason", e.target.value)}
                placeholder="Explain why this attendance record is being corrected..."
                rows={4}
                className={`${inputClass} mt-2 resize-none`}
                required
              />
            </label>

          </div>

          {/* Important Notice */}
          <div className="flex items-start gap-3 rounded-xl border border-amber-100 bg-amber-50/70 p-4">

            <AlertCircle
              size={19}
              className="mt-0.5 shrink-0 text-amber-600"
            />

            <div>
              <p className="text-xs font-bold text-amber-800">
                Important Notice
              </p>

              <p className="mt-1 text-xs leading-5 text-amber-700">
                Manual attendance changes should be logged with the
                administrator identity, timestamp, and correction reason
                in the production system.
              </p>
            </div>

          </div>

          {/* Footer */}
          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">

            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-primary-dark"
            >
              <Save size={16} />
              Save Correction
            </button>

          </div>

        </form>

      </div>
    </div>
  );
}

export default ManualAttendanceModal;