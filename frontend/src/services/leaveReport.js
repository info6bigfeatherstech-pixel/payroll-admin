import { csvRows, label } from "./attendanceRecords.js";

export function reportRows(requests, { search, status, type, department }) {
  const term = search.trim().toLowerCase();
  return requests.filter(row =>
    (!status || row.status === status) &&
    (!type || row.leaveType.id === type) &&
    (!department || row.employee.department?.id === department) &&
    (!term || [row.employee.fullName, row.employee.employeeCode].some(value => value?.toLowerCase().includes(term))));
}

export function leaveCsv(rows) {
  return csvRows(
    ["Request ID", "Employee", "Code", "Department", "Leave type", "Paid", "From", "To",
      "Day part", "Request days", "Status", "Submitted (UTC)", "Reviewed by", "Reviewed (UTC)", "Cancelled (UTC)"],
    rows.map(r => [r.id, r.employee.fullName, r.employee.employeeCode, r.employee.department?.name,
      r.leaveType.name, r.leaveType.isPaid ? "Yes" : "No", r.from, r.to, label(r.dayPart), r.days,
      label(r.status), r.createdAt, r.decidedBy?.fullName, r.decidedAt, r.cancelledAt]),
  );
}
