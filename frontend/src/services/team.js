const base = (import.meta.env?.VITE_TEAM_API_BASE_URL || "http://localhost:4001/api/v1").replace(/\/+$/, "");

// Only the server sets the HttpOnly refresh cookie. Never persist bearer credentials.
let accessToken;
let currentUser;
let refreshing;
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
    const error = new Error(result.message || "Request failed");
    error.status = response.status;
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

async function establish(path, body) {
  const version = generation;
  try {
    const { data } = await request(path, "POST", body);
    if (!data.user?.id || !data.accessToken) throw new Error("Invalid session response.");
    if (version !== generation) throw new Error("Session ended.");
    if (currentUser && currentUser.id !== data.user.id) {
      throw new Error("Account changed. Sign in again.");
    }
    accessToken = data.accessToken;
    publish(data.user);
  } catch (error) {
    if (generation === version) clearSession();
    throw error;
  }
}

export function login(credentials) {
  return withCookieLock(() => establish("/auth/login", credentials));
}

export function refreshSession() {
  refreshing ??= withCookieLock(() => establish("/auth/refresh"))
    .finally(() => { refreshing = undefined; });
  return refreshing;
}

export async function teamRequest(path, method, body) {
  const version = generation;
  const token = accessToken;
  if (!token) throw new Error("Please sign in.");
  try {
    return await request(path, method, body, token);
  } catch (error) {
    if (error.status !== 401 || version !== generation ||
        (path === "/auth/change-password" && error.message === "Current password is incorrect")) throw error;
    if (token === accessToken) await refreshSession();
    if (version !== generation) throw error;
    return request(path, method, body, accessToken);
  }
}

export function updateCurrentUser(user) {
  if (currentUser?.id === user.id) publish(user);
}

export async function logout() {
  try {
    await withCookieLock(() => request("/auth/logout", "POST"));
  } catch {
    window.alert("Server logout failed. The session may resume on reload. Please retry logout when connected.");
  } finally {
    clearSession();
  }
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
  const url = name === "health" || name === "ready"
    ? new URL("/" + name, new URL(base, window.location.origin))
    : base + "/" + name + "/status";
  const response = await fetch(url, { cache: "no-store" });
  const result = await response.json();
  return result.data?.persistence ? "Persistence: " + result.data.persistence : result.message;
}
