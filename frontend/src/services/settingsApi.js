import { skipToken } from "@reduxjs/toolkit/query/react";
import { settingsPatch } from "./settingsFields.js";
import { hasPermission, PERMISSIONS } from "../auth/permissions.js";
import { companyQueryId, workspaceIdentity } from "../context/workspaceIdentity.js";
import { validZone } from "../utils/companyTime.js";
import { api } from "./api.js";
import { queryTeam } from "./directoryApi.js";
import { getUser, teamRequest } from "./team.js";

export function settingsScope(user) {
  const companyId = companyQueryId(user);
  return companyId ? { companyId, userId: user.id } : skipToken;
}

function checkSession(scope) {
  const active = settingsScope(getUser());
  if (active === skipToken || active.companyId !== scope?.companyId || active.userId !== scope?.userId) {
    throw new Error("Company settings are unavailable for this session.");
  }
}

function policyTag(scope) {
  return { type: "CompanySettings", id: JSON.stringify([scope.companyId, scope.userId]) };
}

function verifiedSettings(data) {
  if (!data?.id) throw new Error("Company settings are unavailable.");
  if (!validZone(data.timezone)) throw new Error("Company timezone is missing or invalid.");
  return data;
}

export const settingsApi = api.enhanceEndpoints({ addTagTypes: ["CompanySettings", "CurrentCompany"] }).injectEndpoints({
  endpoints: builder => ({
    companySettings: builder.query({
      queryFn: scope => queryTeam(async () => {
        checkSession(scope);
        const { data } = await teamRequest("/settings");
        checkSession(scope);
        return verifiedSettings(data);
      }),
      providesTags: (_data, _error, scope) => [policyTag(scope)],
      keepUnusedDataFor: 0,
    }),
    updateCompanySettings: builder.mutation({
      queryFn: ({ scope, draft }, { getState }) => queryTeam(async () => {
        checkSession(scope);
        if (!hasPermission(workspaceIdentity(getUser()).role, PERMISSIONS.SETTINGS_EDIT)) {
          throw new Error("You do not have permission to edit company settings.");
        }
        const current = settingsApi.endpoints.companySettings.select(scope)(getState());
        if (!current.data || current.error) throw new Error("Reload company settings before saving.");
        const { changes, errors } = settingsPatch(current.data, draft);
        if (Object.keys(errors).length) throw new Error("Check the highlighted settings.");
        if (!Object.keys(changes).length) throw new Error("No changes to save.");
        const { data } = await teamRequest("/settings", "PATCH", changes);
        checkSession(scope);
        return verifiedSettings(data);
      }),
      invalidatesTags: (result, _error, { scope, draft }) => result ? [
        policyTag(scope),
        ...(Object.hasOwn(draft, "timezone") ? [{ type: "CurrentCompany", id: scope.companyId }] : []),
      ] : [],
    }),
  }),
});

export function useCompanySettingsQuery(user) {
  return settingsApi.useCompanySettingsQuery(settingsScope(user), { refetchOnMountOrArgChange: true });
}
