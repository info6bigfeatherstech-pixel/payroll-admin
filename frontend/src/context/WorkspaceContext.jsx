import { createContext, useContext } from "react";
import { useLinkedEmployeeQuery } from "../services/attendanceApi";
import { useCompanySettingsQuery } from "../services/settingsApi";
import { useCurrentCompanyQuery } from "../services/companyApi";
import { companyContext, companyQueryId, workspaceIdentity } from "./workspaceIdentity";

// Keep one context object during Vite hot reloads. Recreating the context while
// provider and consumer modules refresh separately can make consumers appear
// outside the provider even though the app tree is wrapped correctly.
const WorkspaceContext = globalThis.__PAYROLL_WORKSPACE_CONTEXT__ || createContext(null);
globalThis.__PAYROLL_WORKSPACE_CONTEXT__ = WorkspaceContext;

if (import.meta.hot) {
  import.meta.hot.accept(() => window.location.reload());
}

export function WorkspaceProvider({ children, user }) {
  const { loadLinkedEmployee, ...identity } = workspaceIdentity(user);
  const companyId = companyQueryId(user, identity);
  const companyQuery = useCurrentCompanyQuery(companyId, {
    skip: !companyId,
    refetchOnMountOrArgChange: true,
  });
  const { currentData: linked, error: employeeError, refetch: retryEmployee, isLoading } = useLinkedEmployeeQuery(user.id, {
    skip: !loadLinkedEmployee,
    refetchOnMountOrArgChange: true,
  });
  const policy = useCompanySettingsQuery(user);
  const settings = companyId && !policy.error ? policy.currentData ?? null : null;
  const employee = linked?.isActive ? linked : null;
  const value = {
    ...identity, ...companyContext(companyId, identity.company, companyQuery), user, employee,
    settings, timezone: settings?.timezone ?? null,
    settingsLoading: Boolean(companyId && !settings && !policy.error),
    settingsError: policy.error, retrySettings: companyId ? policy.refetch : undefined,
    activeEmployeeId: employee?.employeeCode,
    employeeError, retryEmployee, employeeLoading: isLoading,
    employeeInactive: linked?.isActive === false,
  };
  return <WorkspaceContext.Provider key={JSON.stringify([user.id, companyId])} value={value}>{children}</WorkspaceContext.Provider>;
}

// This module explicitly reloads on HMR to preserve the shared context above.
// eslint-disable-next-line react-refresh/only-export-components
export function useWorkspace() {
  const context = useContext(WorkspaceContext);
  if (!context) throw new Error("useWorkspace must be used within WorkspaceProvider");
  return context;
}
