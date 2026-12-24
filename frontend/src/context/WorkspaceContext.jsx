import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { departments as defaultDepartments, employeeData } from "../data/dummyData";
import { attendanceData, demoEmployeeMonthlyHistory } from "../data/attendanceData";
import { initialTasks } from "../data/taskData";
import { leaveData, leaveTypes } from "../data/leaveData";
import { demoEndOfDayReports } from "../data/endOfDayReportData";
import { initialPayrollRecords } from "../data/payrollData";
import { salaryRecords as initialSalaryRecords } from "../data/salaryRecordData";
import { initialSettings } from "../data/settingsData";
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
  const [employees, setEmployees] = useState(() => {
    const stored = readStored("payroll.employees", employeeData);
    const demoTeammates = employeeData.filter((employee) => ["EMP011", "EMP012"].includes(employee.employeeId));
    const knownIds = new Set(stored.map((employee) => employee.employeeId));
    return [...stored, ...demoTeammates.filter((employee) => !knownIds.has(employee.employeeId))];
  });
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
  const [tasks, setTasks] = useState(() => {
    const stored = readStored("payroll.tasks", initialTasks);
    const demoTasks = initialTasks.filter((task) => [6, 7].includes(task.id));
    const knownIds = new Set(stored.map((task) => task.id));
    return [...stored, ...demoTasks.filter((task) => !knownIds.has(task.id))];
  });
  const [leaves, setLeaves] = useState(() => {
    const stored = readStored("payroll.leaves", leaveData);
    const demoLeaveHistory = leaveData.filter((leave) => [9, 10].includes(leave.id));
    const knownIds = new Set(stored.map((leave) => leave.id));
    return [...stored, ...demoLeaveHistory.filter((leave) => !knownIds.has(leave.id))];
  });
  const [leavePolicy, setLeavePolicy] = useState(() => {
    const stored = readStored("payroll.leavePolicy", {});
    return {
      ...initialSettings.leave,
      ...stored,
      leaveTypes: Array.isArray(stored.leaveTypes) && stored.leaveTypes.length ? stored.leaveTypes : leaveTypes,
    };
  });
  const [leaveBalanceAdjustments, setLeaveBalanceAdjustments] = useState(() => {
    const stored = readStored("payroll.leaveBalanceAdjustments", []);
    return Array.isArray(stored) ? stored : [];
  });
  const [endOfDayReports, setEndOfDayReports] = useState(() => {
    const stored = readStored("payroll.endOfDayReports", []);
    const savedReports = Array.isArray(stored) ? stored : [];
    const savedKeys = new Set(savedReports.map((report) => `${report.employeeId}:${report.date}`));
    return [
      ...savedReports,
      ...demoEndOfDayReports.filter((report) => !savedKeys.has(`${report.employeeId}:${report.date}`)),
    ];
  });
  const [employeeDocuments, setEmployeeDocuments] = useState(() => readStored("payroll.employeeDocuments", []));
  const [attendanceCorrectionRequests, setAttendanceCorrectionRequests] = useState(() => readStored("payroll.attendanceCorrectionRequests", []));
  const [notifications, setNotifications] = useState(() => readStored("payroll.notifications", []));
  const [payrollRuns, setPayrollRuns] = useState(() => readStored("payroll.runs", []));
  const [payrollRecords, setPayrollRecords] = useState(() => readStored("payroll.records", initialPayrollRecords));
  const [salaryRecords, setSalaryRecords] = useState(() => readStored("payroll.salaryRecords", initialSalaryRecords));
  const [reportTemplates, setReportTemplates] = useState(() => {
    const stored = readStored("payroll.reportTemplates", []);
    return Array.isArray(stored) ? stored : [];
  });
  const [scheduledExports, setScheduledExports] = useState(() => {
    const stored = readStored("payroll.scheduledExports", []);
    return Array.isArray(stored) ? stored : [];
  });
  const [role, setRole] = useState(() => readStored("payroll.role", ROLES.SUPER_ADMIN));
  const [activeEmployeeId, setActiveEmployeeId] = useState(() =>
    readStored("payroll.activeEmployeeId", employeeData[0]?.employeeId || ""),
  );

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
      window.localStorage.setItem("payroll.leavePolicy", JSON.stringify(leavePolicy));
    } catch {
      // Keep leave policy available in memory when browser storage is unavailable.
    }
  }, [leavePolicy]);

  useEffect(() => {
    try {
      window.localStorage.setItem("payroll.leaveBalanceAdjustments", JSON.stringify(leaveBalanceAdjustments));
    } catch {
      // Keep leave adjustments available in memory when browser storage is unavailable.
    }
  }, [leaveBalanceAdjustments]);

  useEffect(() => {
    try {
      window.localStorage.setItem("payroll.endOfDayReports", JSON.stringify(endOfDayReports));
    } catch {
      // Keep end-of-day reports available in memory when browser storage is unavailable.
    }
  }, [endOfDayReports]);

  useEffect(() => {
    try { window.localStorage.setItem("payroll.employeeDocuments", JSON.stringify(employeeDocuments)); } catch { /* Keep documents available in memory when browser storage is full. */ }
  }, [employeeDocuments]);

  useEffect(() => {
    try { window.localStorage.setItem("payroll.attendanceCorrectionRequests", JSON.stringify(attendanceCorrectionRequests)); } catch { /* Keep requests available in memory when browser storage is unavailable. */ }
  }, [attendanceCorrectionRequests]);

  useEffect(() => {
    try { window.localStorage.setItem("payroll.notifications", JSON.stringify(notifications)); } catch { /* Keep notifications available in memory when browser storage is unavailable. */ }
  }, [notifications]);

  useEffect(() => {
    try { window.localStorage.setItem("payroll.runs", JSON.stringify(payrollRuns)); } catch { /* Keep payroll runs available in memory when browser storage is unavailable. */ }
  }, [payrollRuns]);

  useEffect(() => {
    try { window.localStorage.setItem("payroll.records", JSON.stringify(payrollRecords)); } catch { /* Keep payroll records available in memory when browser storage is unavailable. */ }
  }, [payrollRecords]);

  useEffect(() => {
    try { window.localStorage.setItem("payroll.salaryRecords", JSON.stringify(salaryRecords)); } catch { /* Keep salary history available in memory when browser storage is unavailable. */ }
  }, [salaryRecords]);

  useEffect(() => {
    try {
      window.localStorage.setItem("payroll.reportTemplates", JSON.stringify(reportTemplates));
    } catch {
      // Keep report templates available in memory when browser storage is unavailable.
    }
  }, [reportTemplates]);

  useEffect(() => {
    try {
      window.localStorage.setItem("payroll.scheduledExports", JSON.stringify(scheduledExports));
    } catch {
      // Keep scheduled exports available in memory when browser storage is unavailable.
    }
  }, [scheduledExports]);

  useEffect(() => {
    try {
      window.localStorage.setItem("payroll.role", JSON.stringify(role));
    } catch {
      // Keep the selected role in memory when browser storage is unavailable.
    }
  }, [role]);

  useEffect(() => {
    try {
      window.localStorage.setItem("payroll.activeEmployeeId", JSON.stringify(activeEmployeeId));
    } catch {
      // Keep the selected demo employee in memory when browser storage is unavailable.
    }
  }, [activeEmployeeId]);

  useEffect(() => {
    if (employees.length && !employees.some((employee) => employee.employeeId === activeEmployeeId)) {
      setActiveEmployeeId(employees[0].employeeId);
    }
  }, [employees, activeEmployeeId]);

  const addNotification = useCallback((employeeId, title, message, type = "info") => setNotifications((current) => [{ id: `NOTICE-${employeeId}-${Date.now()}`, employeeId, title, message, type, createdAt: new Date().toISOString(), read: false }, ...current]), []);
  const value = useMemo(() => ({ departments, setDepartments, employees, setEmployees, attendance, setAttendance, tasks, setTasks, leaves, setLeaves, leavePolicy, setLeavePolicy, leaveBalanceAdjustments, setLeaveBalanceAdjustments, endOfDayReports, setEndOfDayReports, employeeDocuments, setEmployeeDocuments, attendanceCorrectionRequests, setAttendanceCorrectionRequests, notifications, setNotifications, addNotification, payrollRuns, setPayrollRuns, payrollRecords, setPayrollRecords, salaryRecords, setSalaryRecords, reportTemplates, setReportTemplates, scheduledExports, setScheduledExports, role, setRole, activeEmployeeId, setActiveEmployeeId }), [departments, employees, attendance, tasks, leaves, leavePolicy, leaveBalanceAdjustments, endOfDayReports, employeeDocuments, attendanceCorrectionRequests, notifications, addNotification, payrollRuns, payrollRecords, salaryRecords, reportTemplates, scheduledExports, role, activeEmployeeId]);
  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext);
  if (!context) throw new Error("useWorkspace must be used within WorkspaceProvider");
  return context;
}
