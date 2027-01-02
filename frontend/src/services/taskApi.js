import { progressIssue } from "./taskFields.js";
import { collaborationIssue } from "./taskCollaboration.js";
import { addPeople, eligibleTaskEmployees } from "./projectApi.js";
import { api } from "./api.js";
import { queryTeam } from "./directoryApi.js";
import { getUser, teamRequest } from "./team.js";

const list = { type: "Task", id: "LIST" };
const tags = id => [{ type: "Task", id }, { type: "TaskAssignee", id }];
const projectTags = task => task?.project?.id ? [{ type: "Project", id: task.project.id }] : [];
const detail = id => "/tasks/" + encodeURIComponent(id);
const request = (path, method, body) => queryTeam(async () => (await teamRequest(path, method, body)).data);
const collaborationTags = id => [{ type: "TaskDetail", id }, { type: "TaskActivity", id }];
const invalidate = (_, error, { id }) => error ? [] : [list, ...tags(id), ...collaborationTags(id), "ProjectTasks"];

function collaboration(kind, method, payload) {
  return {
    queryFn: args => {
      const body = payload?.(args);
      const message = body && collaborationIssue(body, kind);
      if (message) return { error: { status: 400, message } };
      const child = method === "PATCH" ? args.itemId : args.proofId;
      const suffix = method === "POST" ? "" : "/" + encodeURIComponent(child);
      return request(detail(args.id) + "/" + kind + suffix, method, body);
    },
    invalidatesTags: (_, error, { id }) => error ? [] : collaborationTags(id),
  };
}

function updatedItem(task, { id, itemId }) {
  return task?.id === id && Array.isArray(task?.checklistItems) &&
    task.checklistItems.find(item => item.id === itemId);
}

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
    providesTags: result => [list, ...(result?.data || []).flatMap(task => [...tags(task.id), ...projectTags(task)])],
  };
}

export const taskApi = api.enhanceEndpoints({ addTagTypes: ["Task", "TaskAssignee", "ProjectTasks", "TaskDetail", "TaskActivity"] }).injectEndpoints({
  endpoints: builder => ({
    addChecklistItem: builder.mutation(collaboration("checklist", "POST", ({ title }) => ({ title: title?.trim() }))),
    updateChecklistItem: builder.mutation({
      ...collaboration("checklist", "PATCH", ({ title, isDone }) => ({ title: title?.trim(), isDone })),
      async onQueryStarted(args, { dispatch, queryFulfilled }) {
        const user = getUser();
        const result = await queryFulfilled.catch(() => null);
        const item = updatedItem(result?.data, args);
        const current = getUser();
        if (!item || current?.id !== user?.id || current?.company?.id !== user?.company?.id) return;
        dispatch(api.util.updateQueryData("task", args.id, task => {
          const cached = updatedItem(task, args);
          if (cached) Object.assign(cached, item);
          else task.checklistItems = result.data.checklistItems;
        }));
      },
      // A complete PATCH response already supplies the saved row. Avoid a racing detail GET.
      invalidatesTags: (task, error, args) => {
        if (error) return [];
        return updatedItem(task, args) ? [{ type: "TaskActivity", id: args.id }] : collaborationTags(args.id);
      },
    }),
    addTaskComment: builder.mutation(collaboration("comments", "POST", ({ body }) => ({ body: body?.trim() }))),
    addTaskProof: builder.mutation(collaboration("proofs", "POST", ({ url, label }) => ({ url: url?.trim(), label: label?.trim() || undefined }))),
    deleteTaskProof: builder.mutation(collaboration("proofs", "DELETE")),
    taskActivity: builder.query({
      queryFn: id => request(detail(id) + "/activity", "GET"),
      providesTags: (_, __, id) => [{ type: "TaskActivity", id }],
      keepUnusedDataFor: 0,
    }),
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
      providesTags: (task, _, id) => [...tags(id), ...projectTags(task), { type: "TaskDetail", id }],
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
  useAddChecklistItemMutation, useUpdateChecklistItemMutation, useAddTaskCommentMutation,
  useAddTaskProofMutation, useDeleteTaskProofMutation, useTaskActivityQuery,
  useTasksQuery, useMyTasksQuery, useTeamTasksQuery, useTaskQuery,
  useUpdateTaskProgressMutation, useUpdateTaskMutation, useCancelTaskMutation } = taskApi;
