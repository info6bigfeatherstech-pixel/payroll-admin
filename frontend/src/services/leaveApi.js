import { api } from "./api.js";
import { queryTeam } from "./directoryApi.js";
import { listAll, teamRequest } from "./team.js";

const root = own => own ? "/leaves/me" : "/leaves";
const types = "/leaves/types";
const typePath = id => types + "/" + encodeURIComponent(id);
const requestPath = ({ own, id }) => root(own) + "/" + encodeURIComponent(id);
const requestTags = ["LeaveRequest", "LeaveBalance"];
const attendanceTags = [...requestTags, "AttendanceDay"];
const typeTags = ["LeaveType", ...requestTags];

function page(path, { page = 1, pageSize = 10, filters = {} } = {}) {
  const params = new URLSearchParams({ page, pageSize });
  for (const [key, value] of Object.entries(filters)) {
    if (value == null || value === "") continue;
    if (path === root(true) && ["employeeId", "departmentId"].includes(key)) continue;
    params.set(key, value);
  }
  // Keep pagination metadata alongside the rows.
  return teamRequest(path + "?" + params);
}

async function data(path, method, body) {
  return (await teamRequest(path, method, body)).data;
}

// The list API accepts one employeeId per request. Never fetch an unfiltered team list.
async function teamLeaves({ employeeIds, status }) {
  const rows = [];
  const ids = [...new Set(employeeIds.filter(Boolean))];
  for (let start = 0; start < ids.length; start += 4) {
    const batch = await Promise.all(ids.slice(start, start + 4).map(async employeeId => {
      const requests = await listAll("leaves", (_, number) =>
        page("/leaves", { page: number, pageSize: 100, filters: { employeeId, status } }));
      return requests.filter(row => row.employeeId === employeeId);
    }));
    rows.push(...batch.flat());
  }
  return rows.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export const leaveApi = api.enhanceEndpoints({ addTagTypes: [...typeTags, "AttendanceDay"] }).injectEndpoints({
  endpoints: builder => {
    const read = (load, tag) => builder.query({
      queryFn: args => queryTeam(() => load(args)),
      providesTags: [tag],
      keepUnusedDataFor: 0,
    });
    const write = (save, tags) => builder.mutation({
      queryFn: args => queryTeam(() => save(args)),
      invalidatesTags: (_, error) => error ? [] : tags,
    });

    return {
      leaveTypeOptions: read(() => listAll("leaves/types"), "LeaveType"),
      leaveTypes: read(args => page(types, args), "LeaveType"),
      leaveType: read(id => data(typePath(id)), "LeaveType"),
      createLeaveType: write(body => data(types, "POST", body), ["LeaveType"]),
      updateLeaveType: write(({ id, ...body }) => data(typePath(id), "PATCH", body), typeTags),
      deactivateLeaveType: write(id => data(typePath(id), "DELETE"), typeTags),

      leaveBalances: read(({ own, year, employeeId }) => {
        const params = new URLSearchParams(own ? { year } : { employeeId, year });
        return data(root(own) + "/balances?" + params);
      }, "LeaveBalance"),
      setLeaveBalance: write(body => data("/leaves/balances", "PUT", body), ["LeaveBalance"]),

      teamLeaveRequests: read(teamLeaves, "LeaveRequest"),
      leaveReport: read(({ from, to }) => listAll("leaves", (_, number) =>
        page("/leaves", { page: number, pageSize: 100, filters: { from, to } })), "LeaveRequest"),
      leaveRequests: read(args => page(root(args?.own), args), "LeaveRequest"),
      leaveRequest: read(args => data(requestPath(args)), "LeaveRequest"),
      createLeaveRequest: write(({ own, employeeId, leaveTypeId, from, to, dayPart, hours, reason }) => {
        const body = { leaveTypeId, from, to, dayPart, reason: reason.trim() };
        if (dayPart === "HOURLY") body.hours = Number(hours);
        if (!own) body.employeeId = employeeId;
        return data(root(own), "POST", body);
      }, requestTags),
      approveLeave: write(({ id, note }) =>
        data(requestPath({ id }) + "/approve", "POST", { note: note?.trim() || undefined }), attendanceTags),
      rejectLeave: write(({ id, note }) =>
        data(requestPath({ id }) + "/reject", "POST", { note: note?.trim() }), requestTags),
      cancelLeave: write(args => data(requestPath(args) + "/cancel", "POST", {}), attendanceTags),
    };
  },
});

export const {
  useLeaveTypeOptionsQuery, useLeaveTypesQuery, useLeaveTypeQuery, useCreateLeaveTypeMutation,
  useUpdateLeaveTypeMutation, useDeactivateLeaveTypeMutation,
  useLeaveBalancesQuery, useSetLeaveBalanceMutation,
  useLeaveReportQuery, useTeamLeaveRequestsQuery, useLeaveRequestsQuery, useLeaveRequestQuery, useCreateLeaveRequestMutation,
  useApproveLeaveMutation, useRejectLeaveMutation, useCancelLeaveMutation,
} = leaveApi;
