const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

const apiFetch = async (path, options = {}) => {
  const res = await fetch(`${BASE_URL}${path}`, {
    credentials: 'include',
    ...options,
    headers: { ...(options.body !== undefined && { 'Content-Type': 'application/json' }), ...options.headers },
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.message || 'Terjadi kesalahan.')
  return data
}

export const getAllSeasons  = ()       => apiFetch('/api/seasons')
export const getWorkerRates = (seasonName, signal) =>
  apiFetch(`/api/seasons/worker/rates?${new URLSearchParams({ season: seasonName || '' })}`, { signal })
// seasonName opsional (mis. "s42"); kosong = season aktif
export const getPublicRates = (seasonName) =>
  apiFetch(
    seasonName
      ? `/api/seasons/public/rates?season=${encodeURIComponent(seasonName)}`
      : '/api/seasons/public/rates',
    { credentials: 'omit' },
  )
export const createSeason   = (body)   => apiFetch('/api/seasons', { method: 'POST',   body: JSON.stringify(body) })
export const updateSeason   = (id, b)  => apiFetch(`/api/seasons/${id}`, { method: 'PATCH',  body: JSON.stringify(b) })
export const deleteSeason   = (id)     => apiFetch(`/api/seasons/${id}`, { method: 'DELETE' })
export const addColumn      = (id, b)  => apiFetch(`/api/seasons/${id}/columns`, { method: 'POST',   body: JSON.stringify(b) })
export const removeColumn   = (id, key)=> apiFetch(`/api/seasons/${id}/columns/${key}`, { method: 'DELETE' })
export const updateRates    = (id, b)  => apiFetch(`/api/seasons/${id}/rates`, { method: 'PUT',    body: JSON.stringify(b) })
export const syncAdminFee  = (id)     => apiFetch(`/api/seasons/${id}/sync-admin-fee`, { method: 'POST' })