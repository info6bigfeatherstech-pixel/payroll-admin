import { ROLES } from "../auth/permissions.js";

const roleCodes = Object.freeze({
  PLATFORM_ADMIN: ROLES.PLATFORM_ADMIN,
  ADMIN: ROLES.SUPER_ADMIN,
  HR: ROLES.HR,
  MANAGER: ROLES.MANAGER,
  TEAM_LEAD: ROLES.TEAM_LEAD,
  EMPLOYEE: ROLES.EMPLOYEE,
});

export function companyQueryId(user, identity) {
  if (!user?.id || user.mustChangePassword) return null;
  const { role, company } = identity ?? workspaceIdentity(user);
  return role && company?.id ? company.id : null;
}

export function companyContext(companyId, summary, query) {
  const companyError = companyId ? query.error ?? null : null;
  return {
    companyId,
    // A failed refetch can retain old RTK data. Never surface it after a denial.
    company: companyId && !companyError ? query.currentData ?? summary : null,
    companyLoading: Boolean(companyId && query.isFetching),
    companyError,
    retryCompany: companyId ? query.refetch : undefined,
  };
}

export function workspaceIdentity(user) {
  const code = user.role?.code;
  const role = Object.hasOwn(roleCodes, code) ? roleCodes[code] : undefined;
  const isPlatformAdmin = role === ROLES.PLATFORM_ADMIN;
  return {
    role,
    isPlatformAdmin,
    isCompanyAdmin: role === ROLES.SUPER_ADMIN,
    company: isPlatformAdmin ? null : user.company ?? null,
    loadLinkedEmployee: ([ROLES.EMPLOYEE, ROLES.TEAM_LEAD, ROLES.MANAGER].includes(role)) && user.mustChangePassword !== true,
  };
}
