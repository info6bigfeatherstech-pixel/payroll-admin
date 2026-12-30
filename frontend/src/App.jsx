import { useEffect, useState, useSyncExternalStore } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import AppRoutes from "./routes/AppRoutes";
import AuthPage from "./pages/AuthPage";
import { WorkspaceProvider } from "./context/WorkspaceContext";
import { getUser, refreshSession, subscribe } from "./services/team";

function App() {
  const user = useSyncExternalStore(subscribe, getUser);
  const [restoreFailed, setRestoreFailed] = useState(false);
  useEffect(() => {
    if (user === undefined && !restoreFailed) refreshSession().catch(() => setRestoreFailed(true));
  }, [user, restoreFailed]);

  if (user === undefined && restoreFailed) return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[var(--color-workspace)] p-8 text-sm">
      <p role="alert">Could not check your session. Please try again.</p>
      <button type="button" onClick={() => setRestoreFailed(false)}
        className="rounded-xl bg-[var(--color-primary)] px-5 py-3 font-semibold text-[var(--color-accent)]">Retry</button>
    </main>
  );
  if (user === undefined) return <p className="p-8" role="status">Checking session…</p>;
  return (
    <BrowserRouter>
      {user ? (
        <WorkspaceProvider key={user.id} user={user}>
          <AppRoutes />
        </WorkspaceProvider>
      ) : (
        <Routes>
          <Route path="/login" element={<AuthPage key="login" mode="login" />} />
          <Route path="/forgot-password" element={<AuthPage key="forgot" mode="forgot" />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      )}
    </BrowserRouter>
  );
}

export default App;
