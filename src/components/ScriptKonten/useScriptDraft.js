import { useCallback, useEffect, useRef, useState } from "react";
import { getScriptKonten, saveScriptKonten } from "../../services/siteService";
import { createBubble, hasContent, sameDraft } from "./scriptKonten.utils";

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

// Simpan ke database hanya lewat tombol (hemat API); selama belum ditekan, tulisan aman di browser ini.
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

  // true = tersimpan, false = gagal, undefined = tidak ada yang disimpan atau bentrok
  const save = useCallback(async () => {
    const sent = latest.current;
    if (busy.current || !sent.dirty) return;
    busy.current = true;
    setSaving(true);
    let stale = false;
    try {
      const { data } = await saveScriptKonten({ contact: sent.contact, bubbles: sent.bubbles, usedContacts: sent.usedContacts, version: sent.version });
      const current = latest.current; // bisa sudah diketik lagi selama menyimpan
      commit({ ...current, version: data.version, dirty: current.contact !== sent.contact || current.bubbles !== sent.bubbles || current.usedContacts !== sent.usedContacts });
      setSyncError("");
      return true;
    } catch (err) {
      stale = err.status === 409;
      if (!stale) setSyncError(err.message);
    } finally {
      busy.current = false;
      setSaving(false);
    }
    if (!stale) return false;
    await load();
  }, [commit, load]);

  useEffect(() => {
    load();
  }, [load]);

  // Kembali ke tab ini: ambil yang terbaru, kecuali ada tulisan yang belum disimpan
  useEffect(() => {
    const onReturn = () => !latest.current.dirty && load();
    window.addEventListener("focus", onReturn);
    return () => window.removeEventListener("focus", onReturn);
  }, [load]);

  const resolveConflict = (useOther) => {
    // Riwayat kontak digabung, tidak ikut hilang bersama script yang tidak dipilih
    const others = conflict.usedContacts || [];
    const usedContacts = [...new Set([...(latest.current.usedContacts || []), ...others])];
    commit(useOther
      ? { ...conflict, usedContacts, dirty: usedContacts.length > others.length }
      : { ...latest.current, usedContacts, version: conflict.version, dirty: true });
    setConflict(null);
    if (!useOther) save();
  };

  return { draft, setDraft, save, loading, saving, conflict, resolveConflict, syncError, localError };
};

export default useScriptDraft;
