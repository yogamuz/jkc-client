const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const apiFetch = async (path, options = {}) => {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    credentials: "include",
    headers: { ...(options.body !== undefined && { "Content-Type": "application/json" }), ...options.headers },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Terjadi kesalahan.");
  return data;
};

export const getOrderPage = (seasonId, params, signal) => {
  const query = new URLSearchParams({ seasonId, ...params });
  return apiFetch(`/api/orders?${query}`, { signal });
};
export const createOrder = (body) =>
  apiFetch("/api/orders", { method: "POST", body: JSON.stringify(body) });
export const createOrderBatch = (rows) =>
  apiFetch("/api/orders/batch", { method: "POST", body: JSON.stringify({ rows }) });
export const getSeasonAnalytics = (seasonId, signal) =>
  apiFetch(`/api/orders/analytics?${new URLSearchParams({ seasonId })}`, { signal });
export const getOrderTrend = (seasonId, timeZone, signal) =>
  apiFetch(`/api/orders/trend?${new URLSearchParams({ seasonId, timeZone })}`, { signal });
export const updateOrder = (id, body) =>
  apiFetch(`/api/orders/${id}`, {
    method: "PATCH",
    body: JSON.stringify(body),
  });
export const deleteOrder = (id) =>
  apiFetch(`/api/orders/${id}`, { method: "DELETE" });
export const markWorkerPaid = (id, workerName, isPaid) =>
  apiFetch(`/api/orders/${id}/workers/${workerName}/paid`, {
    method: "PATCH",
    body: JSON.stringify({ isPaid }),
  });
export const updatePaymentOrders = async (orderIds, savePayment) => {
  const updatedIds = new Set();
  let failedCount = 0;
  for (const orderId of orderIds) {
    try {
      await savePayment(orderId);
      updatedIds.add(orderId);
    } catch {
      failedCount += 1;
    }
  }
  return { updatedIds, failedCount };
};

export const notifyTelegram = (id) =>
  apiFetch(`/api/orders/${id}/notify-telegram`, { method: "POST" });
export const getSeasonSummary = (seasonId) =>
  apiFetch(`/api/orders/summary?seasonId=${seasonId}`);
export const getDashboardSummary = () => apiFetch("/api/dashboard/summary");
export const getWorkersList = (seasonId) => {
  const params = seasonId ? `?seasonId=${seasonId}` : "";
  return apiFetch(`/api/workers${params}`);
};
