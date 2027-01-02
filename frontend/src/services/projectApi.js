import { api } from "./api.js";
import { queryTeam } from "./directoryApi.js";
import { getUser, listAll, teamRequest } from "./team.js";

const path = "/tasks/projects";
const detail = id => path + "/" + encodeURIComponent(id);
const list = { type: "Project", id: "LIST" };
const tag = id => ({ type: "Project", id });
const invalidate = (_, error, { id }) => error ? [] : [list, tag(id)];

export function projectListPath({ page = 1, pageSize = 20, search = "", status = "" } = {}) {
  const params = new URLSearchParams({ page, pageSize });
  if (search.trim()) params.set("search", search.trim());
  if (status !== "") params.set("isActive", status);
  return path + "?" + params;
}

const request = (url, method, body) => queryTeam(async () => (await teamRequest(url, method, body)).data);

const teamTag = id => ({ type: "ProjectTeam", id });
const teamMutation = (collection, method) => ({
  queryFn: ({ id, employeeId, leadEmployeeId }) => {
    const url = detail(id) + "/" + collection;
    if (method === "POST") {
      return request(url, method, collection === "leads" ? { employeeId } : { employeeId, leadEmployeeId });
    }
    return request(url + "/" + encodeURIComponent(employeeId), method,
      method === "PATCH" ? { leadEmployeeId } : undefined);
  },
  invalidatesTags: (_, error, { id }) => error ? [] : [teamTag(id), list],
});

// The current API accepts one employee per addition. Stop at the first
// failure and retain confirmed IDs so the dialog can retry only remaining work.
export async function addPeople(url, employeeIds, leadEmployeeId) {
  const user = getUser();
  const completed = [];
  for (const employeeId of new Set(employeeIds)) {
    if (!user || getUser()?.id !== user.id || getUser()?.company?.id !== user.company?.id) {
      return { error: { status: 401, message: "Session changed.", completed, employeeId } };
    }
    const result = await request(url, "POST", { employeeId, leadEmployeeId });
    if (result.error) return { error: { ...result.error, completed, employeeId } };
    completed.push(employeeId);
  }
  return { data: completed };
}

export const eligibleTaskEmployees = projectId =>
  request("/tasks/assignees" + (projectId ? "?projectId=" + encodeURIComponent(projectId) : ""), "GET");

export const projectApi = api.enhanceEndpoints({ addTagTypes: ["Project", "ProjectTeam", "ProjectTasks", "Task", "TaskAssignee", "TaskActivity"] }).injectEndpoints({
  endpoints: builder => ({
    projects: builder.query({
      queryFn: args => queryTeam(() => teamRequest(projectListPath(args))),
      providesTags: [list],
    }),
    project: builder.query({
      queryFn: id => request(detail(id), "GET"),
      providesTags: (_, __, id) => [tag(id), teamTag(id)],
    }),
    addProjectMembers: builder.mutation({
      queryFn: ({ id, employeeIds, leadEmployeeId }) =>
        addPeople(detail(id) + "/members", employeeIds, leadEmployeeId),
      invalidatesTags: (_, error, { id }) => !error || error.completed?.length ? [teamTag(id), list] : [],
    }),
    projectEmployeeSearch: builder.query({
      queryFn: search => queryTeam(() => listAll("employees", (_, page) =>
        teamRequest("/employees?" + new URLSearchParams({ search, isActive: true, pageSize: 100, page })))),
      providesTags: ["TeamEmployee"],
      keepUnusedDataFor: 0,
    }),
    projectTasks: builder.query({
      queryFn: id => queryTeam(() => listAll("tasks", (_, page) =>
        teamRequest("/tasks?projectId=" + encodeURIComponent(id) + "&pageSize=100&page=" + page))),
      providesTags: (_, __, id) => [{ type: "ProjectTasks", id }, tag(id)],
      keepUnusedDataFor: 0,
    }),
    assignProjectTask: builder.mutation({
      queryFn: ({ id, taskId, title, employeeIds }) => taskId
        ? addPeople("/tasks/" + encodeURIComponent(taskId) + "/assignees", employeeIds)
        : request("/tasks", "POST", { title: title.trim(), projectId: id, assignScope: "USERS",
          assigneeIds: [...new Set(employeeIds)] }),
      invalidatesTags: (_, error, { id, taskId }) => {
        if (error && !error.completed?.length) return [];
        const tags = [{ type: "ProjectTasks", id }, "Task", "TaskAssignee"];
        if (taskId) tags.push({ type: "TaskActivity", id: taskId });
        return tags;
      },
    }),
    addProjectLead: builder.mutation(teamMutation("leads", "POST")),
    removeProjectLead: builder.mutation(teamMutation("leads", "DELETE")),
    addProjectMember: builder.mutation(teamMutation("members", "POST")),
    transferProjectMember: builder.mutation(teamMutation("members", "PATCH")),
    removeProjectMember: builder.mutation(teamMutation("members", "DELETE")),
    createProject: builder.mutation({
      queryFn: body => request(path, "POST", body),
      invalidatesTags: (_, error) => error ? [] : [list],
    }),
    updateProject: builder.mutation({
      queryFn: ({ id, body }) => request(detail(id), "PATCH", body),
      invalidatesTags: invalidate,
    }),
    deactivateProject: builder.mutation({
      queryFn: ({ id }) => request(detail(id), "DELETE"),
      invalidatesTags: invalidate,
    }),
  }),
});

export const { useProjectsQuery, useProjectQuery, useCreateProjectMutation,
  useUpdateProjectMutation, useDeactivateProjectMutation } = projectApi;
