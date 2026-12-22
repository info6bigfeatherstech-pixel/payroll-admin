import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { departments as defaultDepartments, employeeData } from "../data/dummyData";
import { attendanceData } from "../data/attendanceData";

const WorkspaceContext = createContext(null);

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
  const [attendance, setAttendance] = useState(() => readStored("payroll.attendance", attendanceData));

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

  const value = useMemo(() => ({ departments, setDepartments, employees, setEmployees, attendance, setAttendance }), [departments, employees, attendance]);
  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext);
  if (!context) throw new Error("useWorkspace must be used within WorkspaceProvider");
  return context;
}
