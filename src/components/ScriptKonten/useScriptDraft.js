import { useCallback, useEffect, useRef, useState } from "react";
import { getScriptKonten, saveScriptKonten } from "../../services/siteService";
import { createBubble, hasContent, sameDraft } from "./scriptKonten.utils";

const AUTOSAVE_MS = 1500;

// Salinan di browser menjaga tulisan saat offline. Draft lama (sebelum ada database) belum punya version.
const readLocal = (storageKey) => {
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey));
    if (typeof stored?.contact === "string" && Array.isArray(stored.bubbles) && stored.bubbles.length)
      return { ...stored, version: stored.version ?? 0, dirty: stored.dirty ?? hasContent(stored) };
  } catch {
    // Draft rusak atau penyimpanan diblokir: mulai dari kosong.
  }
  return { contact: "", bubbles: [createBubble()], version: 0, dirty: false };
};

// dirty = ada perubahan yang belum masuk database; conflict = isi dari perangkat lain yang bentrok.
const useScriptDraft = (accountId) => {
  const storageKey = `jokicalm_script_konten:${accountId}`;
  const [draft, setState] = useState(() => readLocal(storageKey));
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [conflict, setConflict] = useState(null);
  const [syncError, setSyncError] = useState("");
  const [localError, setLocalError] = useState(false);
  const latest = useRef(draft);
  const busy = useRef(false);

  const commit = useCallback((next) => {
    latest.current = next;
    setState(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      setLocalError(false);
    } catch {
      setLocalError(true);
    }
  }, [storageKey]);

  const setDraft = (update) => commit({ ...latest.current, ...update(latest.current), dirty: true });

  const load = useCallback(async () => {
    if (busy.current) return;
    try {
      const { data } = await getScriptKonten();
      setSyncError("");
      const current = latest.current;
      // Selagi menyimpan, atau isinya tidak lebih baru dari yang ada di sini: abaikan
      if (busy.current) return;
      if (!data && current.version) return commit({ ...current, version: 0, dirty: hasContent(current) }); // dokumennya hilang: buat ulang
      if (!data || data.version <= current.version) return;
      if (!current.dirty || sameDraft(current, data)) commit({ ...data, dirty: false });
      else setConflict(data);
    } catch (err) {
      setSyncError(err.message);
    } finally {
      setLoading(false);
    }
  }, [commit]);

  const save = useCallback(async () => {
    const sent = latest.current;
    if (busy.current || !sent.dirty) return;
    busy.current = true;
    setSaving(true);
    let stale = false;
    try {
      const { data } = await saveScriptKonten({ contact: sent.contact, bubbles: sent.bubbles, version: sent.version });
      const current = latest.current; // bisa sudah diketik lagi selama menyimpan
      commit({ ...current, version: data.version, dirty: current.contact !== sent.contact || current.bubbles !== sent.bubbles });
      setSyncError("");
    } catch (err) {
      stale = err.status === 409;
      if (!stale) setSyncError(err.message);
    } finally {
      busy.current = false;
      setSaving(false);
    }
    if (stale) await load();
  }, [commit, load]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!draft.dirty || loading || conflict) return;
    const timer = setTimeout(save, AUTOSAVE_MS);
    return () => clearTimeout(timer);
  }, [draft, loading, conflict, save]);

  // Simpan sebelum pindah halaman/aplikasi; ambil yang terbaru saat kembali
  useEffect(() => {
    if (conflict) return;
    const onLeave = () => document.visibilityState === "hidden" && save();
    const onReturn = () => (latest.current.dirty ? save() : load());
    document.addEventListener("visibilitychange", onLeave);
    window.addEventListener("focus", onReturn);
    window.addEventListener("online", onReturn);
    return () => {
      document.removeEventListener("visibilitychange", onLeave);
      window.removeEventListener("focus", onReturn);
      window.removeEventListener("online", onReturn);
    };
  }, [conflict, save, load]);
  useEffect(() => () => { save(); }, [save]);

  const resolveConflict = (useOther) => {
    commit(useOther ? { ...conflict, dirty: false } : { ...latest.current, version: conflict.version, dirty: true });
    setConflict(null);
  };

  return { draft, setDraft, save, loading, saving, conflict, resolveConflict, syncError, localError };
};

export default useScriptDraft;
