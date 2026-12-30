const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const handle = async (res) => {
  const data = await res.json();
  if (!res.ok) throw Object.assign(new Error(data.message || "Terjadi kesalahan."), { status: res.status });
  return data;
};

const apiFetch = (path, options = {}) =>
  fetch(`${BASE_URL}${path}`, {
    credentials: "include",
    ...options,
    headers: { ...(options.body !== undefined && { "Content-Type": "application/json" }), ...options.headers },
  }).then(handle);

// Publik (tanpa login)
const pendingPublicSite = new Map();
export const getPublicSite = (view) => {
  const url = view === "link" ? "/api/site/public?view=link" : "/api/site/public";
  if (!pendingPublicSite.has(url)) {
    pendingPublicSite.set(url, apiFetch(url, { credentials: "omit", cache: "no-store" }).finally(() => {
      pendingPublicSite.delete(url);
    }));
  }
  return pendingPublicSite.get(url);
};

// Publik: catat klik tombol halaman link. sendBeacon tetap terkirim walau halaman langsung pindah,
// dan body text/plain tidak memicu preflight CORS. Gagal dicatat tidak boleh mengganggu pengunjung.
export const trackLinkClick = (label) => {
  if (window.self !== window.top) return; // preview di dashboard, bukan klik pengunjung
  try {
    const url = `${BASE_URL}/api/site/public/link-click`;
    const body = JSON.stringify({ label });
    if (navigator.sendBeacon?.(url, body)) return;
    fetch(url, {
      method: "POST",
      body,
      keepalive: true,
      credentials: "omit",
      headers: { "Content-Type": "text/plain" },
    }).catch(() => {});
  } catch {
    // abaikan
  }
};

// Owner: data klik harian halaman link
export const getLinkClickStats = (days = 366, signal) =>
  apiFetch(`/api/site/link-clicks?days=${days}`, { signal });

// Owner: hapus semua data klik halaman link
export const resetLinkClickStats = () => apiFetch("/api/site/link-clicks", { method: "DELETE" });

// Owner: pengaturan halaman publik
export const getSiteSettings = () => apiFetch("/api/site/settings");
export const updateSiteSettings = (body) =>
  apiFetch("/api/site/settings", { method: "PUT", body: JSON.stringify(body) });

export const uploadSiteLinkIcon = (file) => {
  const formData = new FormData();
  formData.append("icon", file);
  return fetch(`${BASE_URL}/api/site/link-icon`, {
    method: "POST",
    credentials: "include",
    body: formData,
  }).then(handle);
};

// Owner: avatar halaman link — pakai FormData, bukan JSON
export const uploadSiteAvatar = (file) => {
  const formData = new FormData();
  formData.append("avatar", file);
  return fetch(`${BASE_URL}/api/site/avatar`, {
    method: "PATCH",
    credentials: "include",
    body: formData,
  }).then(handle);
};

// Owner: spender
export const getSpenders = (includeSuggestions = false) =>
  apiFetch(`/api/spenders${includeSuggestions ? "?includeSuggestions=true" : ""}`);
export const createSpender = (body) =>
  apiFetch("/api/spenders", { method: "POST", body: JSON.stringify(body) });
export const updateSpender = (id, body) =>
  apiFetch(`/api/spenders/${id}`, { method: "PATCH", body: JSON.stringify(body) });
export const deleteSpender = (id) =>
  apiFetch(`/api/spenders/${id}`, { method: "DELETE" });

// Avatar — pakai FormData, bukan JSON
export const uploadSpenderAvatar = (id, file) => {
  const formData = new FormData();
  formData.append("avatar", file);
  return fetch(`${BASE_URL}/api/spenders/${id}/avatar`, {
    method: "PATCH",
    credentials: "include",
    body: formData,
  }).then(handle);
};

// ── VIP (owner) ──────────────────────────────────────────────
// Owner: script konten (satu per akun)
export const getScriptKonten = () => apiFetch("/api/script-konten");
export const saveScriptKonten = (body) =>
  apiFetch("/api/script-konten", { method: "PUT", body: JSON.stringify(body) });

export const getVips = () => apiFetch("/api/vips");
export const createVip = (body) =>
  apiFetch("/api/vips", { method: "POST", body: JSON.stringify(body) });
export const updateVip = (id, body) =>
  apiFetch(`/api/vips/${id}`, { method: "PATCH", body: JSON.stringify(body) });
export const deleteVip = (id) => apiFetch(`/api/vips/${id}`, { method: "DELETE" });
export const updateVipMatchPrice = (matchPrice) =>
  apiFetch("/api/vips/match-price", { method: "PUT", body: JSON.stringify({ matchPrice }) });
