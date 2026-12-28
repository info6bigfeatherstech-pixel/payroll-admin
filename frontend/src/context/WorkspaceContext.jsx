import { createContext, useContext } from "react";
import { useLinkedEmployeeQuery } from "../services/attendanceApi";
import { ROLES } from "../auth/permissions";

// Keep one context object during Vite hot reloads. Recreating the context while
// provider and consumer modules refresh separately can make consumers appear
// outside the provider even though the app tree is wrapped correctly.
const WorkspaceContext = globalThis.__PAYROLL_WORKSPACE_CONTEXT__ || createContext(null);
globalThis.__PAYROLL_WORKSPACE_CONTEXT__ = WorkspaceContext;

if (import.meta.hot) {
  import.meta.hot.accept(() => window.location.reload());
}

const roleCodes = {
  ADMIN: ROLES.SUPER_ADMIN,
  HR: ROLES.HR,
  MANAGER: ROLES.MANAGER,
  EMPLOYEE: ROLES.EMPLOYEE,
};

export function WorkspaceProvider({ children, user }) {
  const role = roleCodes[user.role?.code];
  const personal = role === ROLES.EMPLOYEE || role === ROLES.MANAGER;
  const { currentData: linked, error: employeeError, refetch: retryEmployee, isLoading } = useLinkedEmployeeQuery(user.id, {
    skip: !personal || user.mustChangePassword === true,
    refetchOnMountOrArgChange: true,
  });
  const employee = linked?.isActive ? linked : null;
  const value = {
    role, user, employee,
    activeEmployeeId: employee?.employeeCode,
    employeeError, retryEmployee, employeeLoading: isLoading,
    employeeInactive: linked?.isActive === false,
  };
  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

// This module explicitly reloads on HMR to preserve the shared context above.
// eslint-disable-next-line react-refresh/only-export-components
export function useWorkspace() {
  const context = useContext(WorkspaceContext);
  if (!context) throw new Error("useWorkspace must be used within WorkspaceProvider");
  return context;
}
