import { api } from "./api.js";
import { queryTeam } from "./directoryApi.js";
import { getUser, teamRequest } from "./team.js";
import { hasPermission, PLATFORM_PERMISSIONS } from "../auth/permissions.js";
import { workspaceIdentity } from "../context/workspaceIdentity.js";

export function validCompanyId(id) {
  return typeof id === "string" && /^[\da-f]{8}-[\da-f]{4}-[1-8][\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i.test(id);
}

export const companySortFields = Object.freeze({
  name: "Company Name",
  code: "Company Code",
  createdAt: "Registration Date",
  updatedAt: "Last Updated",
});

const listTag = "PlatformCompanyList";

const detailTag = "PlatformCompany";

function requirePlatformPermission(permission) {
  const user = getUser();
  if (!user?.id || user.company !== null || user.mustChangePassword ||
      !hasPermission(workspaceIdentity(user).role, permission)) {
    throw Object.assign(new Error("Company management access denied."), { status: 403 });
  }
}

export const platformApi = api.enhanceEndpoints({ addTagTypes: [listTag, detailTag] }).injectEndpoints({
  // Vite can reload this module while the shared API still holds the old list query.
  overrideExisting: true,
  endpoints: builder => ({
    createPlatformCompany: builder.mutation({
      // Keep temporary credentials out of serialized Redux action arguments.
      queryFn: readPayload => queryTeam(async () => {
        requirePlatformPermission(PLATFORM_PERMISSIONS.COMPANIES_CREATE);
        const payload = readPayload();
        try {
          const { data } = await teamRequest("/companies", "POST", payload);
          return data.company;
        } catch (error) {
          // Never forward a reflected temporary password to Redux or form errors.
          const password = payload.admin.password;
          if (password && JSON.stringify([error.message, error.details]).includes(JSON.stringify(password).slice(1, -1))) {
            throw Object.assign(new Error("Could not create company. Check the submitted fields."), { status: error.status });
          }
          throw error;
        }
      }),
      invalidatesTags: (_, error) => error ? [] : [listTag],
    }),
    updatePlatformCompany: builder.mutation({
      queryFn: ({ id, name, timezone, statusChange }) => queryTeam(async () => {
        requirePlatformPermission(PLATFORM_PERMISSIONS.COMPANIES_EDIT);
        if (!validCompanyId(id)) throw Object.assign(new Error("Invalid company ID."), { status: 400 });
        const body = {};
        if (typeof statusChange === "boolean") {
          body.isActive = statusChange;
        } else {
          if (name !== undefined) body.name = name;
          if (timezone !== undefined) body.timezone = timezone;
        }
        if (!Object.keys(body).length) throw Object.assign(new Error("No changes to save."), { status: 400 });
        const { data } = await teamRequest("/companies/" + encodeURIComponent(id), "PATCH", body);
        if (data?.id !== id || ("isActive" in body && data.isActive !== body.isActive)) {
          throw new Error("Could not verify the updated company.");
        }
        return data;
      }),
      invalidatesTags: (_, error, { id }) => error ? [] : [listTag, { type: detailTag, id }],
    }),
    platformCompany: builder.query({
      providesTags: (_, error, id) => validCompanyId(id) ? [{ type: detailTag, id }] : [],
      queryFn: id => queryTeam(async () => {
        requirePlatformPermission(PLATFORM_PERMISSIONS.COMPANIES_VIEW);
        if (!validCompanyId(id)) throw new Error("Invalid company ID.");
        const { data } = await teamRequest("/companies/" + encodeURIComponent(id));
        if (data?.id !== id || typeof data.isActive !== "boolean") {
          throw new Error("Could not verify company details.");
        }
        return data;
      }),
    }),
    platformCompanies: builder.query({
      providesTags: [listTag],
      queryFn: ({ page = 1, pageSize = 5, search, isActive, sortBy, sortOrder } = {}) => queryTeam(async () => {
        requirePlatformPermission(PLATFORM_PERMISSIONS.COMPANIES_VIEW);
        const params = new URLSearchParams({
          page, pageSize,
          sortBy: Object.hasOwn(companySortFields, sortBy) ? sortBy : "createdAt",
          sortOrder: sortOrder === "asc" ? "asc" : "desc",
        });
        if (search?.trim()) params.set("search", search.trim());
        if (typeof isActive === "boolean") params.set("isActive", String(isActive));
        const { data, meta } = await teamRequest("/companies?" + params);
        if (!Array.isArray(data) || !Number.isInteger(meta?.total) || !Number.isInteger(meta.totalPages)) {
          throw new Error("Company data is unavailable.");
        }
        return { companies: data, total: meta.total, totalPages: meta.totalPages };
      }),
    }),
  }),
});

export const { usePlatformCompaniesQuery, usePlatformCompanyQuery, useCreatePlatformCompanyMutation,
  useUpdatePlatformCompanyMutation } = platformApi;
