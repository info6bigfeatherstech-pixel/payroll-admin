import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { departments as defaultDepartments, employeeData } from "../data/dummyData";
import { attendanceData, demoEmployeeMonthlyHistory } from "../data/attendanceData";
import { initialTasks } from "../data/taskData";
import { leaveData } from "../data/leaveData";
import { ROLES } from "../auth/permissions";

// Keep one context object during Vite hot reloads. Recreating the context while
// provider and consumer modules refresh separately can make consumers appear
// outside the provider even though the app tree is wrapped correctly.
const WorkspaceContext = globalThis.__PAYROLL_WORKSPACE_CONTEXT__ || createContext(null);
globalThis.__PAYROLL_WORKSPACE_CONTEXT__ = WorkspaceContext;

if (import.meta.hot) {
  import.meta.hot.accept(() => window.location.reload());
}

function readStored(key, fallback) {
  try {
    const stored = window.localStorage.getItem(key);
    return stored ? JSON.parse(stored) : fallback;
  } catch {
    return fallback;
  }
}

export function WorkspaceProvider({ children }) {
  const [departments, setDepartments] = useState(() => readStored("payroll.departments", defaultDepartments));
  const [employees, setEmployees] = useState(() => readStored("payroll.employees", employeeData));
  const [attendance, setAttendance] = useState(() => {
    const storedAttendance = readStored("payroll.attendance", attendanceData);
    const storedDates = new Set(
      storedAttendance.map((record) => `${record.employeeId}:${record.date}`),
    );
    return [
      ...storedAttendance,
      ...demoEmployeeMonthlyHistory.filter(
        (record) => !storedDates.has(`${record.employeeId}:${record.date}`),
      ),
    ];
  });
  const [tasks, setTasks] = useState(() => readStored("payroll.tasks", initialTasks));
  const [leaves, setLeaves] = useState(() => readStored("payroll.leaves", leaveData));
  const [role, setRole] = useState(() => readStored("payroll.role", ROLES.SUPER_ADMIN));

  useEffect(() => {
    try {
      window.localStorage.setItem("payroll.departments", JSON.stringify(departments));
    } catch {
      // Keep the in-memory workspace usable when browser storage is unavailable.
    }
  }, [departments]);

  useEffect(() => {
    try {
      window.localStorage.setItem("payroll.employees", JSON.stringify(employees));
    } catch {
      // Keep the in-memory workspace usable when browser storage is unavailable.
    }
  }, [employees]);

  useEffect(() => {
    try {
      window.localStorage.setItem("payroll.attendance", JSON.stringify(attendance));
    } catch {
      // Keep the in-memory workspace usable when browser storage is unavailable.
    }
  }, [attendance]);

  useEffect(() => {
    try {
      window.localStorage.setItem("payroll.tasks", JSON.stringify(tasks));
    } catch {
      // Keep the in-memory workspace usable when browser storage is unavailable.
    }
  }, [tasks]);

  useEffect(() => {
    try {
      window.localStorage.setItem("payroll.leaves", JSON.stringify(leaves));
    } catch {
      // Keep the in-memory workspace usable when browser storage is unavailable.
    }
  }, [leaves]);

  useEffect(() => {
    try {
      window.localStorage.setItem("payroll.role", JSON.stringify(role));
    } catch {
      // Keep the selected role in memory when browser storage is unavailable.
    }
  }, [role]);

  const value = useMemo(() => ({ departments, setDepartments, employees, setEmployees, attendance, setAttendance, tasks, setTasks, leaves, setLeaves, role, setRole }), [departments, employees, attendance, tasks, leaves, role]);
  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext);
  if (!context) throw new Error("useWorkspace must be used within WorkspaceProvider");
  return context;
}
