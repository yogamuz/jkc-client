const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const apiFetch = async (path, options = {}) => {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    credentials: "include",
    headers: { ...(options.body !== undefined && { "Content-Type": "application/json" }), ...options.headers },
  });
  const data = await res.json();
  if (!res.ok) throw Object.assign(new Error(data.message || "Terjadi kesalahan."), { status: res.status });
  return data;
};

export const loginUser = ({ username, password }) =>
  apiFetch("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });

export const getMe = (signal) => apiFetch("/api/auth/me", { signal });

export const logoutUser = () =>
  apiFetch("/api/auth/logout", { method: "POST" });

export const updateNavOrder = (navOrder) =>
  apiFetch("/api/auth/me/nav-order", {
    method: "PATCH",
    body: JSON.stringify({ navOrder }),
  });

export const getUsers = () => apiFetch("/api/auth/users");

export const createUser = ({ username, password, role, workerId, workerAccess }) =>
  apiFetch("/api/auth/users", {
    method: "POST",
    body: JSON.stringify({ username, password, role, workerId, workerAccess }),
  });

export const updateUserAccess = (id, access) =>
  apiFetch(`/api/auth/users/${id}/access`, {
    method: "PATCH",
    body: JSON.stringify(access),
  });

export const getAccountActivity = (section, accountId) =>
  apiFetch(`/api/auth/${accountId ? `users/${accountId}` : "me"}/activity/${section}`);

export const setAdminFeePaid = (accountId, orderId, isPaid) =>
  apiFetch(`/api/auth/users/${accountId}/activity/orders/${orderId}/paid`, {
    method: "PATCH",
    body: JSON.stringify({ isPaid }),
  });

export const setAllAdminFeesPaid = (accountId, orderIds) =>
  apiFetch(`/api/auth/users/${accountId}/activity/orders/paid`, {
    method: "PATCH",
    body: JSON.stringify({ orderIds }),
  });

export const resetUserPassword = (id, newPassword) =>
  apiFetch(`/api/auth/users/${id}/password`, {
    method: "PATCH",
    body: JSON.stringify({ newPassword }),
  });

// authService.js — tambah setelah resetUserPassword
export const changePassword = ({ currentPassword, newPassword }) =>
  apiFetch("/api/auth/change-password", {
    method: "PATCH",
    body: JSON.stringify({ currentPassword, newPassword }),
  });

export const revokeUserSessions = (id) =>
  apiFetch(`/api/auth/users/${id}/logout`, { method: "POST" });

export const deleteUser = (id) =>
  apiFetch(`/api/auth/users/${id}`, { method: "DELETE" });

// Avatar — pakai FormData, bukan JSON
export const uploadAvatar = (file) => {
  const formData = new FormData();
  formData.append("avatar", file);
  return fetch(`${BASE_URL}/api/auth/avatar`, {
    method: "PATCH",
    credentials: "include",
    body: formData, // tidak pakai Content-Type header, biar browser set boundary sendiri
  }).then(async (res) => {
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Terjadi kesalahan.");
    return data;
  });
};
