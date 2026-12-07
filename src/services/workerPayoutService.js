const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const requestPayout = async (workerName, suffix, options) => {
  const worker = workerName === undefined ? "me" : `by-name/${encodeURIComponent(workerName)}`;
  const response = await fetch(`${BASE_URL}/api/workers/${worker}/payout${suffix}`, {
    ...options,
    credentials: "include",
  });
  if (!response.ok) {
    const data = await response.json().catch(() => null);
    throw new Error(data?.message || "Gagal mengakses metode pembayaran.");
  }
  return response;
};

export const getWorkerPayout = async (workerName, signal) =>
  (await requestPayout(workerName, "", { signal })).json();

export const saveWorkerPayout = async (workerName, body) =>
  (await requestPayout(workerName, "", { method: "PUT", body })).json();

export const deleteWorkerPayout = (workerName) =>
  requestPayout(workerName, "", { method: "DELETE" });

export const getWorkerPayoutQris = async (workerName, signal) =>
  (await requestPayout(workerName, "/qris", { signal })).blob();
