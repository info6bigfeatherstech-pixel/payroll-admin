import { progressIssue } from "./taskFields.js";
import { addPeople, eligibleTaskEmployees } from "./projectApi.js";
import { api } from "./api.js";
import { queryTeam } from "./directoryApi.js";
import { teamRequest } from "./team.js";

const list = { type: "Task", id: "LIST" };
const tags = id => [{ type: "Task", id }, { type: "TaskAssignee", id }];
const detail = id => "/tasks/" + encodeURIComponent(id);
const request = (path, method, body) => queryTeam(async () => (await teamRequest(path, method, body)).data);
const invalidate = (_, error, { id }) => error ? [] : [list, ...tags(id), "ProjectTasks"];

function collection(path) {
  return {
    queryFn: ({ page = 1, pageSize = 20, ...filters } = {}) => queryTeam(() => {
      const params = new URLSearchParams({ page, pageSize });
      for (const key of ["search", "status", "priority", "projectId", "assigneeId", "departmentId",
        "dueFrom", "dueTo", "overdue", "sortBy", "sortOrder"]) {
        const value = filters[key];
        if (value != null && String(value).trim()) params.set(key, String(value).trim());
      }
      return teamRequest(path + "?" + params);
    }),
    providesTags: result => [list, ...(result?.data || []).flatMap(task => tags(task.id))],
  };
}

export const taskApi = api.enhanceEndpoints({ addTagTypes: ["Task", "TaskAssignee", "ProjectTasks"] }).injectEndpoints({
  endpoints: builder => ({
    taskAssignees: builder.query({
      queryFn: ({ projectId } = {}) => eligibleTaskEmployees(projectId),
      providesTags: (_, __, { projectId } = {}) => ["TeamEmployee", ...(projectId ? [
        { type: "Project", id: projectId }, { type: "ProjectTeam", id: projectId },
      ] : [])],
      keepUnusedDataFor: 0,
    }),
    createTask: builder.mutation({
      queryFn: body => request("/tasks", "POST", body),
      invalidatesTags: (task, error) => error ? [] : [list, ...tags(task.id), "ProjectTasks"],
    }),
    addTaskAssignees: builder.mutation({
      queryFn: ({ id, employeeIds }) => addPeople(detail(id) + "/assignees", employeeIds),
      invalidatesTags: (result, error, args) => invalidate(result, error?.completed?.length ? null : error, args),
    }),
    removeTaskAssignee: builder.mutation({
      queryFn: ({ id, employeeId }) => request(detail(id) + "/assignees/" + encodeURIComponent(employeeId), "DELETE"),
      invalidatesTags: invalidate,
    }),
    tasks: builder.query(collection("/tasks")),
    myTasks: builder.query(collection("/tasks/me")),
    teamTasks: builder.query(collection("/tasks/team")),
    task: builder.query({
      queryFn: id => request(detail(id), "GET"),
      providesTags: (_, __, id) => tags(id),
    }),
    updateTaskProgress: builder.mutation({
      queryFn: ({ id, status, progressPercent }) => {
        const message = progressIssue(status, progressPercent);
        if (message) return { error: { status: 400, message } };
        return request(detail(id) + "/progress", "PATCH", { status, progressPercent: Number(progressPercent) });
      },
      invalidatesTags: invalidate,
    }),
    updateTask: builder.mutation({
      queryFn: ({ id, body }) => request(detail(id), "PATCH", body),
      invalidatesTags: invalidate,
    }),
    cancelTask: builder.mutation({
      queryFn: ({ id }) => request(detail(id) + "/cancel", "POST"),
      invalidatesTags: invalidate,
    }),
  }),
});

export const { useTaskAssigneesQuery, useCreateTaskMutation, useAddTaskAssigneesMutation, useRemoveTaskAssigneeMutation,
  useTasksQuery, useMyTasksQuery, useTeamTasksQuery, useTaskQuery,
  useUpdateTaskProgressMutation, useUpdateTaskMutation, useCancelTaskMutation } = taskApi;
