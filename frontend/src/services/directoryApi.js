import { api } from "./api.js";
import { listAll, listPage, teamRequest } from "./team.js";

export async function queryTeam(load) {
  try {
    return { data: await load() };
  } catch (error) {
    return { error: { status: error.status || "FETCH_ERROR", message: error.message,
      ...(error.details && { details: error.details }) } };
  }
}

const userTag = "DirectoryUsers";
const roleTag = "DirectoryRoles";
const tagFor = collection => collection === "users" ? userTag : roleTag;
export const directoryTTL = collection => collection === "users" ? 60 : 300;

export const directoryApi = api.injectEndpoints({
  endpoints: builder => ({
    directoryPage: builder.query({
      queryFn: ({ collection, page }) => queryTeam(() => listPage(collection, page)),
      keepUnusedDataFor: 300,
      providesTags: (result, error, { collection, page }) => [
        { type: tagFor(collection), id: "page-" + page },
        ...(result?.data || []).map(row => ({ type: tagFor(collection), id: row.id })),
      ],
    }),
    accountDetails: builder.query({
      queryFn: (userId) => queryTeam(async () => {
        const { data } = await teamRequest("/auth/me");
        if (data?.id !== userId) throw new Error("Account changed. Please sign in again.");
        return data;
      }),
    }),
    designationOptions: builder.query({
      providesTags: ["Designation"],
      queryFn: () => queryTeam(() =>
        listAll("organization/designations", (collection, page) =>
          teamRequest(`/${collection}?isActive=true&pageSize=100&page=${page}`)
        )
      ),
      keepUnusedDataFor: 300,
    }),
  }),
});

export const { useAccountDetailsQuery, useDesignationOptionsQuery } = directoryApi;

// Dropdowns share the same cached pages as the Roles tab.
export function loadRoles(dispatch) {
  return listAll("roles", (collection, page) =>
    dispatch(directoryApi.endpoints.directoryPage.initiate(
      { collection, page },
      { subscribe: false, forceRefetch: directoryTTL(collection) },
    )).unwrap()
  );
}

// Keep password-bearing request bodies out of Redux actions and DevTools.
export function invalidateDirectory(collection, id) {
  const type = tagFor(collection);
  const tags = [id ? { type, id } : type];
  if (collection === "roles" && id) tags.push(userTag);
  return api.util.invalidateTags(tags);
}
