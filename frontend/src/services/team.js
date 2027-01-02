import { closedMessage, monthConflict } from "./attendanceMonths.js";

const base = (import.meta.env?.VITE_TEAM_API_BASE_URL || "http://localhost:4001/api/v1").replace(/\/+$/, "");

// Only the server sets the HttpOnly refresh cookie. Never persist bearer credentials.
let accessToken;
let currentUser;
let refreshing;
let loggingOut;
let generation = 0;
const listeners = new Set();

export const getUser = () => currentUser;
export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function publish(user) {
  currentUser = user;
  listeners.forEach(listener => listener());
}

function clearSession() {
  generation++;
  refreshing = undefined;
  accessToken = undefined;
  publish(null);
}

async function request(path, method = "GET", body, token) {
  const headers = {};
  if (token) headers.Authorization = "Bearer " + token;
  if (body) headers["Content-Type"] = "application/json";
  const response = await fetch(base + path, {
    method, headers, credentials: "include", cache: "no-store",
    body: body ? JSON.stringify(body) : undefined,
  });
  const result = await response.json();
  if (!response.ok || !result.success) {
    let message = result.message;
    if (path === "/auth/login" && response.status === 422 && result.details) {
      const { formErrors, fieldErrors } = result.details;
      const issues = [formErrors, fieldErrors?.companyCode, fieldErrors?.email, fieldErrors?.password]
        .flat().filter(issue => typeof issue === "string" && issue.trim());
      if (issues.length) message = issues.join(" ");
    }
    const holiday = /^\/holidays(?:[/?]|$)/.test(path);
    if ((holiday || path === "/leaves" || path.startsWith("/leaves/")) && response.status === 422 && result.details) {
      const { formErrors, fieldErrors } = result.details;
      const issues = [formErrors, ...Object.values(fieldErrors || {})].flat().filter(issue => typeof issue === "string" && issue.trim());
      if (issues.length) message = issues.join(" ");
    }
    const closed = /^\/(attendance|punches|corrections|leaves)(\/|$)/.test(path) && monthConflict(response.status, result);
    const error = new Error(closed ? closedMessage(closed) : message || "Request failed");
    if (closed) error.details = { months: closed };
    error.status = response.status;
    error.code = result.code;
    if (holiday && result.details) error.details = result.details;
    if (path === "/tasks" || path.startsWith("/tasks/") || path.startsWith("/months/") || (path === "/settings" && method === "PATCH") || (path === "/companies" && method === "POST") || (path.startsWith("/companies/") && method === "PATCH")) {
      error.details = result.details;
    }
    throw error;
  }
  return result;
}

// Serialize cookie rotation across tabs where Web Locks are supported.
function withCookieLock(work) {
  return globalThis.navigator?.locks
    ? navigator.locks.request("payflow-session", work)
    : work();
}

function sameAccount(user) {
  return currentUser?.id === user?.id && currentUser?.company?.id === user?.company?.id;
}

async function establish(path, body, version = generation) {
  if (version !== generation) throw new Error("Session ended.");
  try {
    const { data } = await request(path, "POST", body);
    if (!data?.user?.id || !data.accessToken) throw new Error("Invalid session response.");
    if (version !== generation) throw new Error("Session ended.");
    if (currentUser && !sameAccount(data.user)) {
      throw new Error("Account changed. Sign in again.");
    }
    accessToken = data.accessToken;
    publish(data.user);
  } catch (error) {
    const transient = error instanceof TypeError || error instanceof SyntaxError ||
      error.status >= 500 || error.status === 429 || error.code === "REFRESH_TOKEN_ROTATED";
    if (generation === version && (path !== "/auth/refresh" || !transient)) clearSession();
    throw error;
  }
}

export async function login(credentials) {
  if (loggingOut) await loggingOut;
  return withCookieLock(() => establish("/auth/login", credentials));
}

export function refreshSession() {
  if (loggingOut) return Promise.reject(new Error("Session ended."));
  const version = generation;
  refreshing ??= withCookieLock(async () => {
    try {
      await establish("/auth/refresh", undefined, version);
    } catch (error) {
      if (error.code !== "REFRESH_TOKEN_ROTATED") throw error;
      await establish("/auth/refresh", undefined, version);
    }
  }).finally(() => {
    if (version === generation) refreshing = undefined;
  });
  return refreshing;
}

export async function teamRequest(path, method, body) {
  const version = generation;
  const token = accessToken;
  if (!token) throw new Error("Please sign in.");
  for (let attempt = 0; ; attempt++) {
    try {
      const result = await request(path, method, body, accessToken);
      if (version !== generation) throw new Error("Session ended.");
      if (path === "/auth/me") {
        if (!sameAccount(result.data)) {
          clearSession();
          throw new Error("Account changed. Sign in again.");
        }
        updateCurrentUser(result.data);
      }
      return result;
    } catch (error) {
      if (version !== generation) throw error;
      if (error.status === 403 && error.code === "PASSWORD_CHANGE_REQUIRED" && !currentUser.mustChangePassword) {
        publish({ ...currentUser, mustChangePassword: true });
      }
      if (error.status !== 401 ||
          (path === "/auth/change-password" && error.message === "Current password is incorrect")) throw error;
      if (attempt > 0) {
        clearSession();
        throw error;
      }
      if (token === accessToken) await refreshSession();
      if (version !== generation) throw error;
    }
  }
}

export function updateCurrentUser(user) {
  if (!currentUser || !sameAccount(user)) return;
  // A late profile response must not undo a password challenge.
  if (!currentUser.mustChangePassword || user.mustChangePassword) publish(user);
}

export function logout() {
  if (loggingOut) return loggingOut;
  const token = accessToken;
  loggingOut = withCookieLock(() => request("/auth/logout", "POST", undefined, token))
    .catch(() => {
      window.alert("Server logout failed. The session may resume on reload. Please retry logout when connected.");
    })
    .finally(() => { loggingOut = undefined; });
  clearSession();
  return loggingOut;
}

export function resetUserPassword(id, temporaryPassword) {
  return teamRequest("/users/" + encodeURIComponent(id) + "/reset-password", "POST", { temporaryPassword });
}

export async function changePassword(body) {
  await teamRequest("/auth/change-password", "POST", body);
  clearSession();
}

export function listPage(collection, page = 1, linked = "") {
  const params = new URLSearchParams({ pageSize: 20, page });
  if (collection === "users" && linked !== "") params.set("linked", linked);
  return teamRequest("/" + collection + "?" + params);
}

export async function listAll(collection, loadPage = listPage) {
  const rows = [];
  let page = 1;
  while (true) {
    const { data, meta } = await loadPage(collection, page);
    rows.push(...data);
    if (!meta || page >= meta.totalPages) return rows;
    page++;
  }
}

export async function readStatus(name) {
  if (name === "months" || name === "holidays") {
    const { data } = await teamRequest("/" + name + "/status", "GET");
    if (data?.module !== name || typeof data.persistence !== "string" || !data.persistence.trim()) {
      throw new Error(name === "months" ? "Invalid Month Closing status response." : "Invalid Holiday Management status response.");
    }
    return "Persistence: " + data.persistence;
  }
  const url = name === "health" || name === "ready"
    ? new URL("/" + name, new URL(base, window.location.origin))
    : base + "/" + name + "/status";
  const response = await fetch(url, { cache: "no-store" });
  const result = await response.json();
  return result.data?.persistence ? "Persistence: " + result.data.persistence : result.message;
}
