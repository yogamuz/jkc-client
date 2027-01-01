import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import ConfirmModal from "../components/ui/ConfirmModal";
import { Plus, Trash2, ArrowUp, ArrowDown, Camera, Eye, EyeOff, ExternalLink, Link2, Link2Off, CircleCheck, ChevronDown, Lock, LockOpen } from "lucide-react";
import CircuitBg from "../components/ui/CircuitBg";
import CornerGlow from "../components/ui/CornerGlow";
import { useWorkersColors, glow } from "../components/DataPages/workers.utils";
import { useTheme } from "../context/ThemeContext";
import {
  getSiteSettings,
  updateSiteSettings,
  uploadSiteAvatar,
} from "../services/siteService";
import { Skeleton } from "../components/ui/Skeleton";
import LinkIconPicker from "../components/ui/LinkIconPicker";
import DescriptionLinesEditor from "../components/ui/DescriptionLinesEditor";
import LinkAccentPicker from "../components/ui/LinkAccentPicker";
import { getLinkAccentColor } from "../constants/linkAccents";

const mono = { fontFamily: "'Courier New', monospace" };
const LINK_ORDER_LOCK_KEY = "joki_link_order_locked";
const LINK_SUBTEXT_MAX_LENGTH = 120;
const LINK_DESCRIPTION_MAX_LENGTH = 300;

const LINK_TYPES = [
  { value: "link", label: "LINK BIASA" },
  { value: "pricelist", label: "LIST HARGA (otomatis)" },
  { value: "wa", label: "WHATSAPP (isi pesan)" },
  { value: "panel", label: "BUKA DESKRIPSI + DONATE" },
];
const SOCIAL_PLATFORMS = [
  "instagram",
  "tiktok",
  "youtube",
  "whatsapp",
  "telegram",
  "facebook",
];

const parseFollowerCount = (value) => {
  const text = String(value ?? "").trim();
  if (text === "") return null;
  if (/^\d+$/.test(text)) return Number(text);

  const thousands = /^(\d+)(?:[.,](\d{1,3}))?k$/i.exec(text);
  if (!thousands) return NaN;
  const [, whole, fraction = ""] = thousands;
  return Number(whole + fraction.padEnd(3, "0"));
};

const pick = (d) => ({
  announcementText: d.announcementText || "",
  waNumber: d.waNumber || "",
  spenderTitle: d.spenderTitle || "",
  profileName: d.profileName || "",
  profileBio: d.profileBio || "",
  links: (d.links || []).map((l, savedIndex) => ({
    savedIndex,
    label: l.label || "",
    type: l.type || "link",
    url: l.url || "",
    subtext: l.subtext || "",
    description: l.description || "",
    descriptionIcons: l.descriptionIcons || [],
    subtextColor: l.subtextColor || "auto",
    iconUrl: l.iconUrl || "",
    accentColor: l.accentColor || "auto",
    isVisible: l.isVisible !== false,
    isDisabled: l.isDisabled === true,
  })),
  socialIcons: (d.socialIcons || []).map((s, savedIndex) => ({
    savedIndex,
    platform: s.platform || "instagram",
    url: s.url || "",
    followerCount: s.followerCount ?? null,
  })),
});

const SiteSettingsPage = () => {
  const C = useWorkersColors();
  const { theme } = useTheme();

  const [form, setForm] = useState({
    announcementText: "",
    waNumber: "",
    spenderTitle: "",
    profileName: "",
    profileBio: "",
    links: [],
    socialIcons: [],
  });
  const [avatar, setAvatar] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [linkStatus, setLinkStatus] = useState(null);
  // tombol link yang sedang dibuka (index); null = semua tertutup
  const [openLink, setOpenLink] = useState(null);
  // kunci urutan: tombol naik/turun tidak bisa diklik; tersimpan per browser
  const [orderLocked, setOrderLocked] = useState(() => {
    try {
      return localStorage.getItem(LINK_ORDER_LOCK_KEY) === "1";
    } catch {
      return false;
    }
  });
  // section yang sedang dibuka; default semua tertutup
  const [openSections, setOpenSections] = useState({ profile: false, pricelist: false });
  const savedFields = useRef({});
  const savedLinks = useRef([]);
  const savedSocials = useRef([]);
  // status simpan per item ikon sosmed & per section (profil / list harga)
  const [socialStatus, setSocialStatus] = useState(null);
  const [sectionStatus, setSectionStatus] = useState(null);
  // konfirmasi hapus item yang sudah tersimpan: { kind: "link" | "social", index }
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [error, setError] = useState("");
  const [flash, setFlash] = useState("");
  const fileRef = useRef(null);
  const previewRef = useRef(null);

  useEffect(() => {
    getSiteSettings()
      .then((res) => {
        const settings = pick(res.data);
        savedLinks.current = settings.links;
        savedSocials.current = settings.socialIcons;
        savedFields.current = settings;
        setForm(settings);
        setAvatar(res.data.avatar || null);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!flash) return;
    const t = setTimeout(() => setFlash(""), 3000);
    return () => clearTimeout(t);
  }, [flash]);

  useEffect(() => {
    if (!linkStatus?.success) return;
    const timer = setTimeout(() => setLinkStatus(null), 2000);
    return () => clearTimeout(timer);
  }, [linkStatus]);

  useEffect(() => {
    if (!socialStatus?.success) return;
    const timer = setTimeout(() => setSocialStatus(null), 2000);
    return () => clearTimeout(timer);
  }, [socialStatus]);

  useEffect(() => {
    if (!sectionStatus?.success) return;
    const timer = setTimeout(() => setSectionStatus(null), 2500);
    return () => clearTimeout(timer);
  }, [sectionStatus]);

  // Setiap selesai menyimpan, muat ulang preview supaya sama dengan halaman publik
  useEffect(() => {
    if (!saving && !uploading) previewRef.current?.contentWindow?.location.reload();
  }, [saving, uploading]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const setLink = (i, key, val) =>
    setForm((f) => ({
      ...f,
      links: f.links.map((l, idx) => (idx === i ? { ...l, [key]: val } : l)),
    }));
  const addLink = () => {
    setOpenLink(form.links.length);
    setForm((f) => ({
      ...f,
      links: [
        ...f.links,
        { label: "", type: "link", url: "", subtext: "", description: "", descriptionIcons: [], subtextColor: "auto", iconUrl: "", accentColor: "auto", isVisible: true, isDisabled: false },
      ],
    }));
  };
  // Simpan urutan/isi daftar tombol yang SUDAH tersimpan sesuai urutan `nextLinks`.
  // Isi yang dikirim diambil dari data tersimpan (bukan form), jadi editan tombol lain
  // yang belum di-✓ tidak ikut tersimpan. Tombol baru yang belum disimpan tetap lokal.
  const persistLinkOrder = async (nextLinks, previousLinks) => {
    const payload = nextLinks
      .filter((l) => l.savedIndex != null)
      .map((l) => {
        const { savedIndex: _savedIndex, ...rest } = savedLinks.current[l.savedIndex];
        return rest;
      });
    setSaving(true);
    setError("");
    try {
      const res = await updateSiteSettings({ links: payload });
      const persisted = pick(res.data).links;
      savedLinks.current = persisted;
      if (persisted.length !== payload.length) {
        // server membuang tombol yang tidak valid -> samakan form dengan data server
        setForm((f) => ({ ...f, links: persisted }));
        setError("Sebagian tombol tidak valid dan tidak tersimpan. Daftar dimuat ulang dari server.");
        return;
      }
      // dihitung di luar setForm: React bisa menjalankan updater dua kali, k jadi kelewatan
      let k = 0;
      const ordered = nextLinks.map((l) => (l.savedIndex == null ? l : { ...l, savedIndex: k++ }));
      setForm((f) => ({ ...f, links: ordered }));
    } catch (err) {
      setOpenLink(null);
      setForm((f) => ({ ...f, links: previousLinks }));
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };
  const removeLink = (i) => {
    if (form.links[i].savedIndex == null) {
      setOpenLink(null);
      setForm((f) => ({ ...f, links: f.links.filter((_, idx) => idx !== i) }));
      return;
    }
    setDeleteTarget({ kind: "link", index: i });
  };
  const toggleOrderLock = () => {
    const next = !orderLocked;
    setOrderLocked(next);
    try {
      localStorage.setItem(LINK_ORDER_LOCK_KEY, next ? "1" : "0");
    } catch {
      // abaikan: kunci tetap berlaku selama halaman terbuka
    }
  };
  const moveLink = (i, dir) => {
    const j = i + dir;
    if (orderLocked || j < 0 || j >= form.links.length) return;
    const previous = form.links;
    const next = [...previous];
    [next[i], next[j]] = [next[j], next[i]];
    setOpenLink(openLink === i ? j : openLink === j ? i : openLink);
    setForm((f) => ({ ...f, links: next }));
    const order = (list) => list.filter((l) => l.savedIndex != null).map((l) => l.savedIndex).join(",");
    // cuma kirim ke server kalau urutan tombol yang tersimpan berubah
    if (order(next) !== order(previous)) persistLinkOrder(next, previous);
  };

  const setSocial = (i, key, val) =>
    setForm((f) => ({
      ...f,
      socialIcons: f.socialIcons.map((s, idx) =>
        idx === i ? { ...s, [key]: val } : s,
      ),
    }));
  const addSocial = () =>
    setForm((f) => ({
      ...f,
      socialIcons: [...f.socialIcons, { platform: "instagram", url: "" }],
    }));
  const removeSocial = (i) => {
    if (form.socialIcons[i].savedIndex == null) {
      setForm((f) => ({ ...f, socialIcons: f.socialIcons.filter((_, idx) => idx !== i) }));
      return;
    }
    setDeleteTarget({ kind: "social", index: i });
  };

  // isi ikon sosmed yang dikirim ke server (tanpa savedIndex, follower sudah jadi angka)
  const toSavedSocial = ({ savedIndex: _savedIndex, ...item }) => ({
    ...item,
    followerCount: parseFollowerCount(item.followerCount),
  });

  // Simpan satu ikon sosmed. Ikon lain dikirim apa adanya dari data tersimpan.
  const handleSaveSocial = async (i) => {
    const item = form.socialIcons[i];
    const clean = toSavedSocial(item);
    if (clean.followerCount !== null && !Number.isSafeInteger(clean.followerCount)) {
      setSocialStatus({ item, message: "Isi jumlah follower seperti 35000, 35k, atau 35.9k.", error: true });
      return;
    }
    if (clean.platform !== "whatsapp" && !clean.url.trim()) {
      setSocialStatus({ item, message: "Isi URL sosmed dulu.", error: true });
      return;
    }
    const payload = savedSocials.current.map(toSavedSocial);
    const index = item.savedIndex ?? payload.length;
    payload[index] = clean;
    setSaving(true);
    setSocialStatus({ item, message: "Menyimpan..." });
    setError("");
    try {
      const res = await updateSiteSettings({ socialIcons: payload });
      const persisted = pick(res.data).socialIcons;
      savedSocials.current = persisted;
      if (persisted.length !== payload.length) {
        setForm((f) => ({ ...f, socialIcons: persisted }));
        setError("Ikon sosmed tidak valid dan tidak tersimpan. Daftar dimuat ulang dari server.");
        setSocialStatus(null);
        return;
      }
      const saved = persisted[index];
      setForm((f) => ({
        ...f,
        socialIcons: f.socialIcons.map((s, idx) => (idx === i ? saved : s)),
      }));
      setSocialStatus({ item: saved, message: "Ikon tersimpan.", success: true });
    } catch (err) {
      setSocialStatus({ item, message: err.message, error: true });
    } finally {
      setSaving(false);
    }
  };

  // Hapus item yang sudah tersimpan (setelah konfirmasi)
  const confirmDelete = async () => {
    const { kind, index } = deleteTarget;
    if (kind === "link") {
      const previous = form.links;
      const next = previous.filter((_, idx) => idx !== index);
      setOpenLink(null);
      setForm((f) => ({ ...f, links: next }));
      await persistLinkOrder(next, previous);
    } else {
      const removed = form.socialIcons[index];
      const payload = savedSocials.current
        .filter((_, idx) => idx !== removed.savedIndex)
        .map(toSavedSocial);
      setSaving(true);
      setError("");
      try {
        const res = await updateSiteSettings({ socialIcons: payload });
        savedSocials.current = pick(res.data).socialIcons;
          setForm((f) => ({
          ...f,
          socialIcons: f.socialIcons
            .filter((_, idx) => idx !== index)
            .map((s) =>
              s.savedIndex != null && s.savedIndex > removed.savedIndex
                ? { ...s, savedIndex: s.savedIndex - 1 }
                : s,
            ),
        }));
      } catch (err) {
        setError(err.message);
      } finally {
        setSaving(false);
      }
    }
    setDeleteTarget(null);
  };

  // Simpan sekumpulan field teks (profil / list harga) tanpa menyentuh bagian lain
  const handleSaveSection = async (key, fields, successMessage) => {
    setSaving(true);
    setError("");
    setSectionStatus({ key, message: "Menyimpan..." });
    try {
      const body = Object.fromEntries(fields.map((field) => [field, form[field]]));
      const res = await updateSiteSettings(body);
      const fresh = pick(res.data);
      const saved = Object.fromEntries(fields.map((field) => [field, fresh[field]]));
      savedFields.current = { ...savedFields.current, ...saved };
      setForm((f) => ({ ...f, ...saved }));
      setSectionStatus({ key, message: successMessage, success: true });
    } catch (err) {
      setSectionStatus({ key, message: err.message, error: true });
    } finally {
      setSaving(false);
    }
  };

  const handleAvatar = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const res = await uploadSiteAvatar(file);
      setAvatar(res.data.avatar || null);
      setFlash("Avatar berhasil diupload.");
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSaveLink = async (i) => {
    const { savedIndex: index = null, ...link } = form.links[i];
    setSaving(true);
    setLinkStatus({ item: form.links[i], message: "Menyimpan..." });
    setError("");
    setFlash("");
    try {
      const res = await updateSiteSettings({
        linkUpdate: { index, previous: savedLinks.current[index], link },
      });
      const links = pick(res.data).links;
      const saved = links[index ?? links.length - 1];
      if (!saved) throw new Error("Link tidak tersimpan.");
      const snapshot = [...savedLinks.current];
      snapshot[saved.savedIndex] = saved;
      savedLinks.current = snapshot;
      const nextLinks = form.links.map((item, idx) => idx !== i ? item : saved);
      setForm((f) => ({
        ...f,
        links: f.links.map((item, idx) => idx !== i ? item :
          item === form.links[i] ? saved : { ...item, savedIndex: saved.savedIndex }),
      }));
      setLinkStatus({ item: saved, message: "Link tersimpan.", success: true });
      // tombol baru disimpan di urutan paling akhir di server; kalau di form posisinya
      // bukan di akhir, simpan juga urutannya supaya sama dengan yang terlihat
      const order = nextLinks.filter((l) => l.savedIndex != null).map((l) => l.savedIndex);
      if (index === null && order.some((v, k) => v !== k)) {
        setSaving(false);
        await persistLinkOrder(nextLinks, nextLinks);
      }
    } catch (err) {
      setLinkStatus({ item: form.links[i], message: err.message, error: true });
    } finally {
      setSaving(false);
    }
  };

  const label = {
    ...mono,
    display: "block",
    fontSize: "0.62rem",
    fontWeight: 900,
    letterSpacing: "2px",
    color: C.muted,
    marginBottom: "6px",
    textTransform: "uppercase",
  };
  const input = {
    ...mono,
    width: "100%",
    boxSizing: "border-box",
    background: C.trackBg,
    color: C.text,
    border: `1px solid ${C.border}`,
    padding: "0.6rem 0.75rem",
    fontSize: "0.8rem",
    outline: "none",
  };
  const hint = { ...mono, fontSize: "0.62rem", color: C.muted, marginTop: "5px" };
  const panel = {
    border: `1px solid ${C.border}`,
    background: C.panel2,
    padding: "1.25rem",
    display: "flex",
    flexDirection: "column",
    gap: "1.1rem",
    minWidth: 0,
  };
  const section = {
    ...mono,
    fontSize: "0.62rem",
    fontWeight: 900,
    letterSpacing: "3px",
    color: C.cyan,
    borderBottom: `1px solid ${C.border}`,
    paddingBottom: "0.5rem",
  };
  const iconBtn = (color = C.muted) => ({
    background: "transparent",
    border: `1px solid ${C.border}`,
    color,
    cursor: "pointer",
    padding: "0 8px",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
  });
  const saveBtn = {
    ...mono,
    background: "transparent",
    border: `1px solid ${C.yellow}`,
    color: C.yellow,
    padding: "0.5rem 1.2rem",
    fontSize: "0.68rem",
    fontWeight: 900,
    letterSpacing: "2px",
    cursor: saving ? "not-allowed" : "pointer",
    opacity: saving ? 0.6 : 1,
  };
  const sectionSave = (key, fields, successMessage, text = "SIMPAN") => (
    <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
      <button type="button" disabled={saving} onClick={() => handleSaveSection(key, fields, successMessage)} style={saveBtn}>
        {saving && sectionStatus?.key === key && !sectionStatus.error && !sectionStatus.success ? "MENYIMPAN..." : text}
      </button>
      {sectionStatus?.key === key && (sectionStatus.error || sectionStatus.success) && (
        <span role="status" style={{ ...hint, marginTop: 0, color: sectionStatus.error ? "#ff6b6b" : C.green }}>
          {sectionStatus.message}
        </span>
      )}
    </div>
  );
  // Judul kartu yang bisa ditutup (arsip) supaya halaman tidak panjang
  const archiveHeader = (title, isOpen, onToggle, item, saved, iconUrl, hasOwnChevron) => (
    <button
      type="button"
      aria-expanded={isOpen}
      onClick={onToggle}
      style={{ ...label, width: "100%", margin: 0, padding: "0.75rem 0", background: "transparent", border: "none", color: isOpen ? C.cyan : C.text, cursor: "pointer", textAlign: "left", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem" }}
    >
      <span style={{ minWidth: 0, display: "inline-flex", alignItems: "center", gap: "0.6rem" }}>
        <span style={{ minWidth: 0, overflowWrap: "anywhere" }}>{title}</span>
        {iconUrl && (
          <img src={iconUrl} alt="" width={22} height={22} style={{ borderRadius: "50%", objectFit: "cover", flexShrink: 0, margin: "-4px 0" }} />
        )}
      </span>
      <span style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", flexShrink: 0 }}>
        {JSON.stringify(item) !== JSON.stringify(saved) && <span style={{ color: C.yellow }}>Belum disimpan</span>}
        {!hasOwnChevron && <ChevronDown size={14} aria-hidden="true" style={{ transform: isOpen ? "rotate(180deg)" : "none" }} />}
      </span>
    </button>
  );
  const sectionHeader = (key, title, fields, extra = [], savedExtra = []) =>
    archiveHeader(
      title,
      openSections[key],
      () => setOpenSections((o) => ({ ...o, [key]: !o[key] })),
      [...fields.map((field) => form[field]), ...extra],
      [...fields.map((field) => savedFields.current[field]), ...savedExtra],
    );
  const sectionPanel = (key) => ({ ...panel, padding: openSections[key] ? "0 1.25rem 1.25rem" : "0 1.25rem" });
  const dashedBtn = {
    ...mono,
    background: "transparent",
    border: `1px dashed ${C.cyan}`,
    color: C.cyan,
    padding: "4px 12px",
    fontSize: "0.62rem",
    fontWeight: 900,
    letterSpacing: "1.5px",
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    alignSelf: "flex-start",
  };

  return (
    <div
      style={{
        padding: "clamp(1rem, 4vw, 2.5rem)",
        background: C.bg,
        width: "100%",
        boxSizing: "border-box",
        minHeight: "100vh",
        position: "relative",
        overflow: "clip", // bukan "hidden", supaya preview bisa sticky
      }}
    >
      <CircuitBg />
      <CornerGlow />

      <div style={{ marginBottom: "1.75rem", position: "relative", zIndex: 1 }}>
        <div
          style={{
            ...mono,
            fontSize: "0.6rem",
            fontWeight: 700,
            letterSpacing: "4px",
            color: C.muted,
            marginBottom: "4px",
          }}
        >
          OWNER ONLY
        </div>
        <h1
          style={{
            ...mono,
            fontSize: "clamp(2rem, 8vw, 4rem)",
            fontWeight: 900,
            color: C.yellow,
            margin: 0,
            letterSpacing: "-2px",
            textTransform: "uppercase",
            lineHeight: 0.9,
            textShadow: glow(theme, `0 0 40px ${C.yellow}60`),
          }}
        >
          Halaman Harga
        </h1>
        <div
          style={{
            width: "40px",
            height: "2px",
            background: C.yellow,
            marginTop: "10px",
            boxShadow: glow(theme, `0 0 10px ${C.yellow}`),
          }}
        />
      </div>

      <style>{`
        .jc-site-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        @media (max-width: 900px) { .jc-site-grid { grid-template-columns: minmax(0, 1fr); } }
      `}</style>
      <div
        className="jc-site-grid"
        style={{
          position: "relative",
          zIndex: 1,
          display: "grid",
          width: "100%",
          maxWidth: "none",
          boxSizing: "border-box",
          gap: "1.25rem",
          alignItems: "start",
        }}
      >
        {loading ? (
          <div style={panel}>
            <Skeleton h={110} />
            <Skeleton h={36} />
            <Skeleton h={36} />
          </div>
        ) : (
          <>
            <div style={{ minWidth: 0, display: "flex", flexDirection: "column", gap: "1.25rem" }}>
            <div style={sectionPanel("profile")}>
            {/* ── Halaman link (jokicalm.store) ── */}
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                {sectionHeader("profile", "HALAMAN LINK (jokicalm.store)", ["profileName", "profileBio"], form.socialIcons, savedSocials.current)}
              </div>
              <a
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                style={{ ...dashedBtn, alignSelf: "auto", textDecoration: "none" }}
              >
                <ExternalLink size={12} aria-hidden="true" />
                <span>LIHAT HALAMAN</span>
              </a>
            </div>
            {openSections.profile && (
            <>

            <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
              <div
                onClick={() => !uploading && fileRef.current?.click()}
                title="Ganti avatar"
                style={{
                  width: 72,
                  height: 72,
                  borderRadius: "50%",
                  border: `2px solid ${C.yellow}`,
                  background: avatar
                    ? `url(${avatar}) center/cover`
                    : C.trackBg,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  color: C.muted,
                  flexShrink: 0,
                }}
              >
                {!avatar && <Camera size={22} />}
              </div>
              <input
                ref={fileRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleAvatar}
                style={{ display: "none" }}
              />
              <div style={hint}>
                {uploading
                  ? "Mengupload..."
                  : "Klik lingkaran untuk ganti foto profil (maks 2MB, otomatis dipotong persegi)."}
              </div>
            </div>

            <div>
              <label style={label}>Nama profil</label>
              <input
                value={form.profileName}
                onChange={set("profileName")}
                maxLength={40}
                style={input}
              />
            </div>

            <div>
              <label style={label}>Bio</label>
              <textarea
                value={form.profileBio}
                onChange={set("profileBio")}
                rows={3}
                maxLength={300}
                style={{ ...input, resize: "vertical", lineHeight: 1.5 }}
              />
              <div style={hint}>
                Enter = baris baru. ({form.profileBio.length}/300)
              </div>
            </div>
            {sectionSave("profile", ["profileName", "profileBio"], "Nama profil & bio tersimpan.", "SIMPAN PROFIL")}

            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              <label style={label}>Ikon sosmed (di bawah bio)</label>
              {form.socialIcons.map((s, i) => (
                <div key={i}>
                  <div className="jc-join" style={{ "--jc-join-border": C.border, width: "100%" }}>
                  <select
                    value={s.platform}
                    onChange={(e) => setSocial(i, "platform", e.target.value)}
                    style={{ ...input, width: "34%" }}
                  >
                    {SOCIAL_PLATFORMS.map((p) => (
                      <option key={p} value={p}>
                        {p.toUpperCase()}
                      </option>
                    ))}
                  </select>
                  <input
                    value={s.url}
                    onChange={(e) => setSocial(i, "url", e.target.value)}
                    placeholder={
                      s.platform === "whatsapp"
                        ? "kosong = pakai nomor WA order"
                        : "https://..."
                    }
                    style={{ ...input, flex: 1 }}
                  />
                  <button
                    type="button"
                    title="Simpan ikon"
                    aria-label={`Simpan ikon ${s.platform}`}
                    disabled={saving}
                    onClick={() => handleSaveSocial(i)}
                    style={iconBtn(C.cyan)}
                  >
                    <CircleCheck size={15} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    title="Hapus"
                    disabled={saving}
                    onClick={() => removeSocial(i)}
                    style={iconBtn("#ff6b6b")}
                  >
                    <Trash2 size={13} />
                  </button>
                  <input
                    aria-label={`Jumlah follower ${s.platform} (opsional)`}
                    hidden={s.platform === "whatsapp"}
                    placeholder="Jumlah follower, mis. 35.9k (opsional)"
                    value={s.followerCount ?? ""}
                    onChange={(e) =>
                      setSocial(i, "followerCount", e.target.value)
                    }
                    style={{ ...input, width: "100%" }}
                  />
                  </div>
                  {socialStatus?.item === s && (
                    <span role="status" style={{ ...hint, marginTop: 0, width: "100%", color: socialStatus.error ? "#ff6b6b" : C.green }}>
                      {socialStatus.message}
                    </span>
                  )}
                </div>
              ))}
              <div style={hint}>Klik ✓ untuk menyimpan ikon itu. Hapus langsung tersimpan setelah dikonfirmasi.</div>
              <button type="button" onClick={addSocial} style={dashedBtn}>
                <Plus size={12} /> TAMBAH IKON
              </button>
            </div>
            </>
            )}
            </div>

            {/* ── Tombol link: satu kartu per tombol ── */}
            <div style={{ minWidth: 0, display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              <div style={{ ...section, display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem" }}>
                <span>Tombol link</span>
                <button
                  type="button"
                  title={orderLocked ? "Buka kunci urutan" : "Kunci urutan"}
                  aria-pressed={orderLocked}
                  onClick={toggleOrderLock}
                  style={{ ...dashedBtn, alignSelf: "auto", ...(orderLocked && { color: C.yellow, border: `1px dashed ${C.yellow}` }) }}
                >
                  {orderLocked ? <Lock size={12} aria-hidden="true" /> : <LockOpen size={12} aria-hidden="true" />}
                  URUTAN
                </button>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: "0.6rem" }}>
              {form.links.map((l, i) => (
                <div
                  key={i}
                  style={{ ...panel, padding: openLink === i ? "0 1.25rem 1.25rem" : "0 1.25rem", gap: "0.6rem", opacity: l.isVisible ? 1 : 0.6 }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      {archiveHeader(`#${i + 1} - ${l.label || "tanpa nama"}`, openLink === i, () => setOpenLink(openLink === i ? null : i), l, savedLinks.current[l.savedIndex], l.iconUrl, true)}
                    </div>
                    <div className="jc-join" style={{ "--jc-join-border": C.border, flexShrink: 0 }}>
                      <button
                        type="button"
                        title="Naik"
                        aria-label={`Naikkan ${l.label || i + 1}`}
                        disabled={saving || orderLocked || i === 0}
                        onClick={() => moveLink(i, -1)}
                        style={{ ...iconBtn(), minHeight: 28, opacity: orderLocked || i === 0 ? 0.35 : 1 }}
                      >
                        <ArrowUp size={13} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        title="Turun"
                        aria-label={`Turunkan ${l.label || i + 1}`}
                        disabled={saving || orderLocked || i === form.links.length - 1}
                        onClick={() => moveLink(i, 1)}
                        style={{ ...iconBtn(), minHeight: 28, opacity: orderLocked || i === form.links.length - 1 ? 0.35 : 1 }}
                      >
                        <ArrowDown size={13} aria-hidden="true" />
                      </button>
                    </div>
                    {/* hanya untuk klik mouse/sentuh; keyboard memakai judul kartu */}
                    <button
                      type="button"
                      aria-hidden="true"
                      tabIndex={-1}
                      onClick={() => setOpenLink(openLink === i ? null : i)}
                      style={{ ...iconBtn(openLink === i ? C.cyan : C.text), border: "none", padding: "0 4px", minHeight: 28 }}
                    >
                      <ChevronDown size={14} style={{ transform: openLink === i ? "rotate(180deg)" : "none" }} />
                    </button>
                  </div>
                  {openLink === i && (
                  <>
                  <div style={{ display: "flex", gap: "0.4rem" }}>
                    <input
                      value={l.label}
                      onChange={(e) => setLink(i, "label", e.target.value)}
                      placeholder="Teks tombol"
                      maxLength={60}
                      style={{ ...input, flex: 1 }}
                    />
                    <select
                      value={l.type}
                      onChange={(e) => setLink(i, "type", e.target.value)}
                      style={{ ...input, width: "40%" }}
                    >
                      {LINK_TYPES.map((t) => (
                        <option key={t.value} value={t.value}>
                          {t.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  {l.type !== "pricelist" && l.type !== "panel" && (
                    <input
                      value={l.url}
                      onChange={(e) => setLink(i, "url", e.target.value)}
                      placeholder={
                        l.type === "wa"
                          ? "Isi pesan WhatsApp, mis: mau jokgen dong"
                          : "https://..."
                      }
                      maxLength={500}
                      style={input}
                    />
                  )}
                  {l.type === "panel" && (
                    <>
                      <textarea
                        value={l.url}
                        onChange={(e) => setLink(i, "url", e.target.value)}
                        placeholder="URL donate, satu per baris"
                        aria-label="URL donate, satu per baris"
                        rows={2}
                        maxLength={500}
                        style={{ ...input, resize: "vertical", lineHeight: 1.5 }}
                      />
                      <div style={hint}>
                        Satu URL jadi satu tombol. Ikon Saweria dan SociaBuzz muncul otomatis.
                      </div>
                      <div style={hint}>Deskripsi singkat di atas tombol DONATE</div>
                      <DescriptionLinesEditor
                        description={l.description}
                        icons={l.descriptionIcons}
                        onChange={(description, icons) => {
                          setLink(i, "description", description);
                          setLink(i, "descriptionIcons", icons);
                        }}
                        maxLength={LINK_DESCRIPTION_MAX_LENGTH}
                        disabled={saving}
                        colors={C}
                        inputStyle={input}
                        buttonStyle={dashedBtn}
                      />
                      <div style={{ ...hint, textAlign: "right" }}>
                        {l.description.length}/{LINK_DESCRIPTION_MAX_LENGTH}
                      </div>
                    </>
                  )}
                  <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                    <input
                      value={l.subtext}
                      onChange={(e) => setLink(i, "subtext", e.target.value)}
                      placeholder="Teks kecil di bawah tombol (mis: joki.calm · 35.9K followers)"
                      maxLength={LINK_SUBTEXT_MAX_LENGTH}
                      style={{ ...input, flex: 1, minWidth: 0 }}
                    />
                    <LinkAccentPicker
                      value={l.subtextColor}
                      index={i}
                      onChange={(value) => setLink(i, "subtextColor", value)}
                      disabled={saving}
                      colors={C}
                      theme={theme}
                      buttonAccent={getLinkAccentColor(l.accentColor, i, theme === "light")}
                    />
                  </div>
                  <div style={hint}>Ikon rank: ketik :epic: :legend: :mawi: :honor: :glory: :imo: :grandmaster:</div>
                  <div style={{ ...hint, textAlign: "right" }}>
                    {l.subtext.length}/{LINK_SUBTEXT_MAX_LENGTH}
                  </div>
                  <LinkIconPicker
                    iconUrl={l.iconUrl}
                    onChange={(url) => setLink(i, "iconUrl", url)}
                    disabled={saving}
                    buttonStyle={dashedBtn}
                  >
                    <LinkAccentPicker
                      value={l.accentColor}
                      index={i}
                      onChange={(value) => setLink(i, "accentColor", value)}
                      disabled={saving}
                      colors={C}
                      theme={theme}
                    />
                  </LinkIconPicker>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "0.5rem",
                      flexWrap: "wrap",
                    }}
                  >
                    <div className="jc-join" style={{ "--jc-join-border": C.border }}>
                      <button
                        type="button"
                        aria-label="Tampilkan tombol"
                        aria-pressed={l.isVisible}
                        title={l.isVisible ? "Sembunyikan tombol" : "Tampilkan tombol"}
                        onClick={() => setLink(i, "isVisible", !l.isVisible)}
                        style={{ ...iconBtn(l.isVisible ? C.cyan : C.muted), minHeight: 28 }}
                      >
                        {l.isVisible ? <Eye size={14} aria-hidden="true" /> : <EyeOff size={14} aria-hidden="true" />}
                      </button>
                      <button
                        type="button"
                        aria-label="Aktifkan klik"
                        aria-pressed={!l.isDisabled}
                        title={l.isDisabled ? "Aktifkan klik" : "Nonaktifkan klik"}
                        onClick={() => setLink(i, "isDisabled", !l.isDisabled)}
                        style={{ ...iconBtn(l.isDisabled ? C.muted : C.cyan), minHeight: 28 }}
                      >
                        {l.isDisabled ? <Link2Off size={14} aria-hidden="true" /> : <Link2 size={14} aria-hidden="true" />}
                      </button>
                    </div>
                    <div className="jc-join" style={{ "--jc-join-border": C.border }}>
                      <button
                        type="button"
                        title="Simpan link"
                        aria-label={`Simpan link ${l.label || i + 1}`}
                        disabled={saving}
                        onClick={() => handleSaveLink(i)}
                        style={{ ...iconBtn(C.cyan), minHeight: 28 }}
                      >
                        <CircleCheck size={15} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        title="Hapus"
                        disabled={saving}
                        onClick={() => removeLink(i)}
                        style={iconBtn("#ff6b6b")}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                  {linkStatus?.item === l && (
                    <span role="status" style={{ ...hint, color: linkStatus.error ? "#ff6b6b" : C.green }}>
                      {linkStatus.message}
                    </span>
                  )}
                  </>
                  )}
                </div>
              ))}
              </div>
              <div style={hint}>Klik ✓ untuk menyimpan isi tombol itu. Naik/turun dan hapus langsung tersimpan.</div>
              <button type="button" onClick={addLink} style={dashedBtn}>
                <Plus size={12} /> TAMBAH TOMBOL
              </button>
              <div style={hint}>
                Jumlah followers diisi manual lewat teks kecil. Tidak bisa
                otomatis tanpa API resmi Instagram/TikTok.
              </div>
            </div>
            </div>

            {/* kolom kanan setinggi kolom kiri, supaya preview bisa sticky */}
            <div style={{ minWidth: 0, display: "flex", flexDirection: "column", gap: "1.25rem", alignSelf: "stretch" }}>
            <div style={sectionPanel("pricelist")}>
            {/* ── Halaman list harga ── */}
            {sectionHeader("pricelist", "LIST HARGA", ["announcementText", "waNumber", "spenderTitle"])}
            {openSections.pricelist && (
            <>

            <div>
              <label style={label}>Teks pengumuman</label>
              <textarea
                value={form.announcementText}
                onChange={set("announcementText")}
                rows={5}
                maxLength={500}
                style={{ ...input, resize: "vertical", lineHeight: 1.5 }}
              />
              <div style={hint}>
                Tampil di atas daftar harga. Enter = baris baru. (
                {form.announcementText.length}/500)
              </div>
            </div>

            <div>
              <label style={label}>Nomor WhatsApp order</label>
              <input
                value={form.waNumber}
                onChange={set("waNumber")}
                placeholder="62895385134865"
                style={input}
              />
              <div style={hint}>
                Format 62xxxxxxxxxx (tanpa + atau spasi). Dipakai semua tombol order.
              </div>
            </div>

            <div>
              <label style={label}>Judul section spender</label>
              <input
                value={form.spenderTitle}
                onChange={set("spenderTitle")}
                maxLength={60}
                style={input}
              />
            </div>

            {sectionSave("pricelist", ["announcementText", "waNumber", "spenderTitle"], "List harga tersimpan. Halaman publik langsung ikut berubah.")}
            </>
            )}
            </div>

            {/* ── Preview halaman link, ikut turun saat scroll ── */}
            <div style={{ position: "sticky", top: "4.5rem", minWidth: 0, display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              <div style={section}>PREVIEW</div>
              <iframe
                ref={previewRef}
                src="/"
                title="Preview halaman link"
                style={{
                  width: "100%",
                  height: 800, // tinggi awal; setelah dimuat diatur usePreviewFrame sesuai isinya
                  boxSizing: "border-box",
                  border: `1px solid ${C.border}`,
                }}
              />
              <div style={hint}>Berubah otomatis setelah disimpan.</div>
            </div>
            </div>

            <div
              style={{
                gridColumn: "1 / -1",
                display: "flex",
                flexDirection: "column",
                gap: "0.75rem",
              }}
            >
            {error && (
              <div style={{ ...mono, fontSize: "0.72rem", color: "#ff6b6b" }}>{error}</div>
            )}
            {flash && (
              <div style={{ ...mono, fontSize: "0.72rem", color: C.green }}>{flash}</div>
            )}

            </div>
          </>
        )}
      </div>

      {deleteTarget && createPortal(
        <ConfirmModal
          open
          title={deleteTarget.kind === "link" ? "HAPUS TOMBOL" : "HAPUS IKON"}
          message={deleteTarget.kind === "link"
            ? `Hapus tombol "${form.links[deleteTarget.index]?.label || "tanpa nama"}" dari halaman link? Langsung tersimpan.`
            : `Hapus ikon ${(form.socialIcons[deleteTarget.index]?.platform || "").toUpperCase()} dari halaman link? Langsung tersimpan.`}
          confirmText="HAPUS"
          variant="danger"
          loading={saving}
          onConfirm={confirmDelete}
          onCancel={() => { if (!saving) setDeleteTarget(null); }}
        />,
        document.body,
      )}
    </div>
  );
};

export default SiteSettingsPage;
