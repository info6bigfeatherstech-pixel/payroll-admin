import { useState } from "react";
import { HeartPulse, Mail, MapPin, Pencil, Phone, Save, UserRound, X } from "lucide-react";
import { useWorkspace } from "../../context/WorkspaceContext";

export default function EmployeeProfileCard({ employee }) {
  const { setEmployees, addNotification } = useWorkspace();
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState("");
  const [form, setForm] = useState({ email: employee.email || "", phone: employee.phone || "", address: employee.address || "", dateOfBirth: employee.dateOfBirth || "", bloodGroup: employee.bloodGroup || "", emergencyContactName: employee.emergencyContactName || "", emergencyContactRelation: employee.emergencyContactRelation || "", emergencyContactPhone: employee.emergencyContactPhone || "" });
  const update = (field, value) => setForm((current) => ({ ...current, [field]: value }));
  const save = (event) => {
    event.preventDefault();
    setEmployees((current) => current.map((item) => item.employeeId === employee.employeeId ? { ...item, ...form } : item));
    addNotification(employee.employeeId, "Profile updated", "Your personal and emergency contact details were updated.", "success");
    setEditing(false);
    setMessage("Your profile details have been saved.");
  };
  const fieldClass = "mt-1.5 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-3 py-2.5 text-xs text-[var(--color-text-primary)] outline-none transition focus:border-[var(--color-accent-dark)] focus:ring-2 focus:ring-[var(--color-accent-light)]";
  const fields = [
    ["Email", "email", "email"], ["Phone", "phone", "tel"], ["Date of birth", "dateOfBirth", "date"],
    ["Address", "address", "text"], ["Emergency contact name", "emergencyContactName", "text"],
    ["Relationship", "emergencyContactRelation", "text"], ["Emergency contact phone", "emergencyContactPhone", "tel"],
  ];

  return <section className="h-full rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm sm:p-5">
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-accent-light)] text-[var(--color-accent-dark)]"><UserRound size={18} /></span><div><h2 className="text-sm font-bold text-[var(--color-text-primary)]">My profile</h2><p className="mt-0.5 text-xs text-[var(--color-text-muted)]">Personal and emergency contact details</p></div></div><button type="button" onClick={() => { setEditing((value) => !value); setMessage(""); }} className="flex items-center gap-1.5 rounded-xl border border-[var(--color-border)] px-3 py-2 text-xs font-semibold text-[var(--color-text-secondary)] transition hover:bg-[var(--color-surface-hover)]">{editing ? <X size={14} /> : <Pencil size={14} />}{editing ? "Cancel" : "Edit profile"}</button></div>
    {message && <p role="status" className="mb-3 rounded-lg bg-[var(--color-success-bg)] px-3 py-2 text-xs text-[var(--color-success)]">{message}</p>}
    {editing ? <form onSubmit={save} className="grid gap-3 sm:grid-cols-2">{fields.map(([label, key, type]) => <label key={key} className="text-[11px] font-semibold text-[var(--color-text-secondary)]">{label}<input type={type} required={key === "email" || key === "phone"} value={form[key]} onChange={(event) => update(key, event.target.value)} className={fieldClass} /></label>)}<label className="text-[11px] font-semibold text-[var(--color-text-secondary)]">Blood group<select value={form.bloodGroup} onChange={(event) => update("bloodGroup", event.target.value)} className={fieldClass}><option value="">Select blood group</option>{["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((group) => <option key={group}>{group}</option>)}</select></label><div className="flex justify-end sm:col-span-2"><button type="submit" className="flex items-center gap-1.5 rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-xs font-bold text-white transition hover:opacity-90"><Save size={14} />Save profile</button></div></form> : <div className="grid gap-2 sm:grid-cols-2">{[[Mail, employee.email || "Email not added"], [Phone, employee.phone || "Phone not added"], [MapPin, employee.address || "Address not added"], [HeartPulse, employee.bloodGroup || "Blood group not added"]].map(([Icon, value], index) => <div key={index} className="flex min-w-0 items-center gap-2.5 rounded-xl bg-[var(--color-surface-secondary)] px-3 py-3"><Icon size={15} className="shrink-0 text-[var(--color-accent-dark)]" /><span className="truncate text-xs text-[var(--color-text-secondary)]">{value}</span></div>)}</div>}
  </section>;
}
