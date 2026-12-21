import { useEffect, useState } from "react";
import { X, ShieldCheck } from "lucide-react";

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
      checkIn: form.status === "Absent" || form.status === "On Leave"
        ? "--"
        : form.checkIn || "--",
      checkOut: form.status === "Absent" || form.status === "On Leave"
        ? "--"
        : form.checkOut || "--",
      workingHours: "--",
      method: "Manual",
      correctionReason: form.reason,
    });
  };

  const inputClass =
    "mt-2 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-primary";

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">

      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-2xl">

        <div className="flex items-center justify-between border-b border-slate-100 p-5">
          <div>
            <h2 className="text-lg font-bold text-slate-800">
              Correct Attendance
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              {employee?.name} · {employee?.employeeId}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-5">

          <label className="block text-sm font-medium text-slate-600">
            Attendance Status

            <select
              value={form.status}
              onChange={(e) =>
                setForm({ ...form, status: e.target.value })
              }
              className={inputClass}
            >
              <option value="Present">Present</option>
              <option value="Absent">Absent</option>
              <option value="Late">Late</option>
              <option value="On Leave">On Leave</option>
            </select>
          </label>

          {form.status !== "Absent" && form.status !== "On Leave" && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

              <label className="text-sm font-medium text-slate-600">
                Check In

                <input
                  type="time"
                  value={form.checkIn}
                  onChange={(e) =>
                    setForm({ ...form, checkIn: e.target.value })
                  }
                  className={inputClass}
                />
              </label>

              <label className="text-sm font-medium text-slate-600">
                Check Out

                <input
                  type="time"
                  value={form.checkOut}
                  onChange={(e) =>
                    setForm({ ...form, checkOut: e.target.value })
                  }
                  className={inputClass}
                />
              </label>

            </div>
          )}

          <label className="block text-sm font-medium text-slate-600">
            Reason for Correction *

            <textarea
              value={form.reason}
              onChange={(e) =>
                setForm({ ...form, reason: e.target.value })
              }
              placeholder="Explain why this attendance record is being corrected..."
              rows={3}
              className={inputClass}
              required
            />
          </label>

          <div className="flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-xs leading-5 text-amber-800">
            <ShieldCheck size={17} className="mt-0.5 shrink-0" />
            Manual changes should be logged with the admin identity,
            timestamp and correction reason in the production system.
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">

            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-dark"
            >
              Save Correction
            </button>

          </div>

        </form>
      </div>
    </div>
  );
}

export default ManualAttendanceModal;