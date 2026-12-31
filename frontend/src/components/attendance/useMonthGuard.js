import { ROLES } from "../../auth/permissions";
import { useState } from "react";
import { useWorkspace } from "../../context/WorkspaceContext";
import { useAttendanceMonthsQuery } from "../../services/attendanceApi";
import { affectedMonths, canReadMonths, closedMessage, monthAccess } from "../../services/attendanceMonths";

export function useMonthGuard(from, to = from, { enabled = true, leave = false } = {}) {
  const { role } = useWorkspace();
  const [denied, setDenied] = useState(null);
  const months = affectedMonths(from, to);
  const readable = canReadMonths(role);
  const years = enabled && readable ? [...new Set(months.map(month => month.slice(0, 4)))] : [];
  // The 31-day request limit permits at most two calendar years.
  const first = useAttendanceMonthsQuery(years[0], { skip: !years[0], refetchOnMountOrArgChange: 60 });
  const second = useAttendanceMonthsQuery(years[1], { skip: !years[1], refetchOnMountOrArgChange: 60 });
  const queries = [first, second].slice(0, years.length);
  const refresh = () => queries.forEach(query => {
    if (!query.isUninitialized && !query.isFetching) query.refetch();
  });
  const conflict = error => {
    if (error?.status !== 409 || !error.details?.months?.length) return false;
    setDenied({ months: error.details.months, scope: months.join() });
    refresh();
    return true;
  };
  const rejected = denied?.scope === months.join() ? denied.months : denied?.months.filter(month => months.includes(month));
  // Employee and manager leave operations are checked by the mutation itself.
  const serverOnly = leave && ([ROLES.EMPLOYEE, ROLES.TEAM_LEAD, ROLES.MANAGER].includes(role));
  let state = serverOnly ? { serverOnly: true } : monthAccess(months, queries);
  if (rejected?.length) state = { blocked: true, message: closedMessage(rejected) };
  if (from && to && !months.length) state = { blocked: true, message: "Choose a valid range of up to 31 days." };
  return {
    ...state, conflict,
    retry: queries.length && months.length ? () => { setDenied(null); refresh(); } : undefined,
  };
}
