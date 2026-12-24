import { useEffect, useRef, useState } from "react";
import { Camera, CheckCircle2, Clock3, MapPin, VideoOff } from "lucide-react";
import { useWorkspace } from "../../context/WorkspaceContext";
import { initialSettings } from "../../data/settingsData";

const dateKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const timeText = () => new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true });
const distance = (a, b) => {
  const rad = (n) => n * Math.PI / 180;
  const dLat = rad(b.latitude - a.latitude), dLon = rad(b.longitude - a.longitude);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.latitude)) * Math.cos(rad(b.latitude)) * Math.sin(dLon / 2) ** 2;
  return 6371000 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
};

export default function SelfAttendanceCard({ employee }) {
  const { attendance, setAttendance, addNotification } = useWorkspace();
  const [open, setOpen] = useState(false), [action, setAction] = useState("checkIn"), [stream, setStream] = useState(null);
  const [selfie, setSelfie] = useState(""), [location, setLocation] = useState(null), [error, setError] = useState(""), [busy, setBusy] = useState(false);
  const videoRef = useRef(null);
  const record = attendance.find((x) => x.employeeId === employee.employeeId && x.date === dateKey());
  let settings = initialSettings;
  try { settings = { ...initialSettings, ...JSON.parse(localStorage.getItem("payroll.settings") || "{}") }; } catch { /* use defaults */ }
  const rule = { ...initialSettings.attendance, ...(settings.attendance || {}) };
  const canIn = !record?.checkIn || record.checkIn === "--";
  const canOut = !canIn && (!record?.checkOut || record.checkOut === "--");

  useEffect(() => { if (videoRef.current && stream) videoRef.current.srcObject = stream; }, [stream]);
  const stopCamera = () => { stream?.getTracks().forEach((t) => t.stop()); setStream(null); };
  useEffect(() => () => stream?.getTracks().forEach((t) => t.stop()), [stream]);
  const close = () => { stopCamera(); setOpen(false); setSelfie(""); setLocation(null); setError(""); };

  const begin = async (next) => {
    setAction(next); setOpen(true); setBusy(true); setSelfie(""); setLocation(null); setError("");
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error("Camera access requires HTTPS or localhost.");
      setStream(await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" }, audio: false }));
    } catch (e) { setError(e.message || "Camera permission was denied."); }
    try {
      const pos = await new Promise((resolve, reject) => navigator.geolocation ? navigator.geolocation.getCurrentPosition(resolve, () => reject(new Error("Allow location access to continue.")), { enableHighAccuracy: true, timeout: 12000 }) : reject(new Error("Location is not available.")));
      setLocation({ latitude: pos.coords.latitude, longitude: pos.coords.longitude, accuracy: Math.round(pos.coords.accuracy) });
    } catch (e) { setError((old) => old ? `${old} ${e.message}` : e.message); }
    setBusy(false);
  };
  const capture = () => {
    const video = videoRef.current;
    if (!video?.videoWidth) return setError("Camera is still starting. Try again shortly.");
    const canvas = document.createElement("canvas"), scale = Math.min(1, 720 / video.videoWidth);
    canvas.width = Math.round(video.videoWidth * scale); canvas.height = Math.round(video.videoHeight * scale);
    canvas.getContext("2d").drawImage(video, 0, 0, canvas.width, canvas.height);
    setSelfie(canvas.toDataURL("image/jpeg", 0.55)); setError("");
  };
  const submit = () => {
    if (!selfie || !location) return setError("Capture a selfie and allow location access before submitting.");
    const configured = rule.officeLatitude !== "" && rule.officeLongitude !== "";
    const meters = configured ? Math.round(distance(location, { latitude: Number(rule.officeLatitude), longitude: Number(rule.officeLongitude) })) : null;
    const inRange = configured ? meters <= Number(rule.locationRadiusMeters || 200) : null;
    const now = new Date(), stamp = now.toISOString();
    const evidence = { latitude: location.latitude, longitude: location.longitude, accuracy: location.accuracy, distanceFromOffice: meters, selfie, capturedAt: stamp, locationReview: inRange === true ? "Verified" : inRange === false ? "Outside allowed radius" : "Office location not configured" };
    setAttendance((current) => {
      const existing = current.find((x) => x.employeeId === employee.employeeId && x.date === dateKey());
      if (action === "checkIn") {
        const lateAt = rule.lateAfter || "09:15", [h, m] = lateAt.split(":").map(Number);
        const late = now.getHours() * 60 + now.getMinutes() > h * 60 + m;
        const next = { ...(existing || {}), id: existing?.id || `SELF-${employee.employeeId}-${dateKey()}`, employeeId: employee.employeeId, name: employee.name, department: employee.department, date: dateKey(), checkIn: timeText(), checkInAt: stamp, checkOut: existing?.checkOut || "--", workingHours: existing?.workingHours || "--", status: inRange === true ? late ? "Late" : "Present" : "Pending", method: "Selfie + GPS", checkInEvidence: evidence };
        return existing ? current.map((x) => x.id === existing.id ? next : x) : [...current, next];
      }
      if (!existing?.checkIn || existing.checkIn === "--") return current;
      const start = existing.checkInAt ? new Date(existing.checkInAt) : now;
      const next = { ...existing, checkOut: timeText(), checkOutAt: stamp, workingHours: Math.max(0, (now - start) / 3600000).toFixed(1), checkOutEvidence: evidence };
      return current.map((x) => x.id === existing.id ? next : x);
    });
    addNotification(employee.employeeId, action === "checkIn" ? "Checked in" : "Checked out", `${action === "checkIn" ? "Check-in" : "Check-out"} recorded at ${timeText()}.`, "success");
    close();
  };

  return <>
    <article className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-4"><div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-accent-light)] text-[var(--color-accent-dark)]"><Clock3 size={18} /></span><div><h2 className="text-sm font-bold text-[var(--color-text-primary)]">Today’s attendance</h2><p className="mt-0.5 text-xs text-[var(--color-text-muted)]">Selfie and location are required for each action.</p></div></div>
        {canIn ? <button onClick={() => begin("checkIn")} className="rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-xs font-bold text-white">Check in</button> : canOut ? <button onClick={() => begin("checkOut")} className="rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-xs font-bold text-white">Check out</button> : <span className="flex items-center gap-1 rounded-xl bg-[var(--color-success-bg)] px-3 py-2 text-xs font-bold text-[var(--color-success)]"><CheckCircle2 size={14} />Day complete</span>}
      </div>
      <div className="mt-4 grid gap-2 sm:grid-cols-3">{[["Check in", record?.checkIn], ["Check out", record?.checkOut], ["Location", record?.checkInEvidence?.locationReview]].map(([label, value]) => <div key={label} className="rounded-xl bg-[var(--color-surface-secondary)] px-3 py-2.5"><p className="text-[10px] text-[var(--color-text-muted)]">{label}</p><p className="mt-1 text-xs font-bold text-[var(--color-text-primary)]">{value && value !== "--" ? value : "Not recorded"}</p></div>)}</div>
    </article>
    {open && <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-md" onMouseDown={(e) => e.target === e.currentTarget && close()}><div className="w-full max-w-lg rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-2xl">
      <div className="flex justify-between"><div><p className="text-[10px] font-bold uppercase tracking-widest text-[var(--color-accent-dark)]">Employee attendance</p><h2 className="mt-1 text-lg font-bold text-[var(--color-text-primary)]">{action === "checkIn" ? "Check in" : "Check out"}</h2><p className="mt-1 text-xs text-[var(--color-text-muted)]">Take a selfie and share your current location.</p></div><button onClick={close} aria-label="Close" className="px-2 text-xl text-[var(--color-text-muted)]">×</button></div>
      <div className="mt-5 overflow-hidden rounded-xl bg-slate-950">{selfie ? <img src={selfie} alt="Attendance selfie" className="mx-auto max-h-64 w-full object-contain" /> : stream ? <video ref={videoRef} autoPlay playsInline muted className="max-h-64 w-full object-cover" /> : <div className="flex h-44 items-center justify-center text-slate-300"><Camera size={28} /></div>}</div>
      <p className="mt-3 flex items-center gap-1.5 text-xs text-[var(--color-text-secondary)]"><MapPin size={14} />{location ? `GPS ready · ±${location.accuracy}m` : busy ? "Getting location…" : "Location required"}</p>
      {error && <p role="alert" className="mt-3 rounded-lg bg-[var(--color-danger-bg)] px-3 py-2 text-xs text-[var(--color-danger)]">{error}</p>}
      {!rule.officeLatitude || !rule.officeLongitude ? <p className="mt-3 rounded-lg bg-[var(--color-warning-bg)] px-3 py-2 text-xs text-[var(--color-warning)]">Office coordinates are not set. This record will be marked Pending for review.</p> : null}
      <div className="mt-5 flex justify-end gap-2"><button onClick={capture} disabled={!stream} className="flex items-center gap-1.5 rounded-xl border border-[var(--color-border)] px-3.5 py-2.5 text-xs font-semibold text-[var(--color-text-secondary)] disabled:opacity-50"><Camera size={14} />{selfie ? "Retake selfie" : "Capture selfie"}</button><button onClick={submit} disabled={!selfie || !location || busy} className="rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-xs font-bold text-white disabled:opacity-45">Submit attendance</button></div>
    </div></div>}
  </>;
}
