import { useWorkspace } from "../context/WorkspaceContext";

export default function CompanyTimeBoundary({ children }) {
  const { timezone, settingsLoading, settingsError, retrySettings } = useWorkspace();
  if (settingsLoading) return <p role="status">Loading company timezone...</p>;
  if (!timezone) return <p role="alert">
    {settingsError?.message || "Company timezone unavailable."}{" "}
    {retrySettings && <button className="underline" onClick={retrySettings}>Retry</button>}
  </p>;
  return children;
}
