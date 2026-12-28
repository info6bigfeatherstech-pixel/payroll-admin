import { useEffect, useSyncExternalStore } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import AppRoutes from "./routes/AppRoutes";
import AuthPage from "./pages/AuthPage";
import { WorkspaceProvider } from "./context/WorkspaceContext";
import { getUser, refreshSession, subscribe } from "./services/team";
import { store } from "./app/store";
import { api } from "./services/api";

function App() {
  const user = useSyncExternalStore(subscribe, getUser);
  useEffect(() => {
    if (user === undefined) refreshSession().catch(() => {});
    if (user === null) store.dispatch(api.util.resetApiState());
  }, [user]);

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
