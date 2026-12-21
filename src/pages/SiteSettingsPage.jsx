import { useState, useEffect, useRef } from "react";
import { Plus, Trash2, ArrowUp, ArrowDown, Camera, Eye, EyeOff, Link2, Link2Off, CircleCheck } from "lucide-react";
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
import LinkAccentPicker from "../components/ui/LinkAccentPicker";
import { getLinkAccentColor } from "../constants/linkAccents";

const mono = { fontFamily: "'Courier New', monospace" };
const LINK_SUBTEXT_MAX_LENGTH = 120;

const LINK_TYPES = [
  { value: "link", label: "LINK BIASA" },
  { value: "pricelist", label: "LIST HARGA (otomatis)" },
  { value: "wa", label: "WHATSAPP (isi pesan)" },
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
    subtextColor: l.subtextColor || "auto",
    iconUrl: l.iconUrl || "",
    accentColor: l.accentColor || "auto",
    isVisible: l.isVisible !== false,
    isDisabled: l.isDisabled === true,
  })),
  socialIcons: (d.socialIcons || []).map((s) => ({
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
  const savedLinks = useRef([]);
  const [error, setError] = useState("");
  const [flash, setFlash] = useState("");
  const fileRef = useRef(null);

  useEffect(() => {
    getSiteSettings()
      .then((res) => {
        const settings = pick(res.data);
        savedLinks.current = settings.links;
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

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const setLink = (i, key, val) =>
    setForm((f) => ({
      ...f,
      links: f.links.map((l, idx) => (idx === i ? { ...l, [key]: val } : l)),
    }));
  const addLink = () =>
    setForm((f) => ({
      ...f,
      links: [
        ...f.links,
        { label: "", type: "link", url: "", subtext: "", subtextColor: "auto", iconUrl: "", accentColor: "auto", isVisible: true, isDisabled: false },
      ],
    }));
  const removeLink = (i) =>
    setForm((f) => ({ ...f, links: f.links.filter((_, idx) => idx !== i) }));
  const moveLink = (i, dir) =>
    setForm((f) => {
      const j = i + dir;
      if (j < 0 || j >= f.links.length) return f;
      const links = [...f.links];
      [links[i], links[j]] = [links[j], links[i]];
      return { ...f, links };
    });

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
  const removeSocial = (i) =>
    setForm((f) => ({
      ...f,
      socialIcons: f.socialIcons.filter((_, idx) => idx !== i),
    }));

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
      setForm((f) => ({
        ...f,
        links: f.links.map((item, idx) => idx !== i ? item :
          item === form.links[i] ? saved : { ...item, savedIndex: saved.savedIndex }),
      }));
      setLinkStatus({ item: saved, message: "Link tersimpan.", success: true });
    } catch (err) {
      setLinkStatus({ item: form.links[i], message: err.message, error: true });
    } finally {
      setSaving(false);
    }
  };

  const handleSave = async () => {
    setLinkStatus(null);
    const socialIcons = form.socialIcons.map((s) => ({
      ...s,
      followerCount: parseFollowerCount(s.followerCount),
    }));
    const hasInvalidFollowerCount = socialIcons.some(
      ({ followerCount }) => followerCount !== null && !Number.isSafeInteger(followerCount),
    );
    if (hasInvalidFollowerCount) {
      setError("Isi jumlah follower seperti 35000, 35k, atau 35.9k.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const links = form.links.map(({ savedIndex, ...link }) => link);
      const res = await updateSiteSettings({ ...form, links, socialIcons });
      const settings = pick(res.data);
      savedLinks.current = settings.links;
      setForm(settings);
      setFlash("Pengaturan tersimpan. Halaman publik langsung ikut berubah.");
    } catch (err) {
      setError(err.message);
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
        overflow: "hidden",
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
            <div style={panel}>
            {/* ── Halaman link (jokicalm.store) ── */}
            <div style={section}>HALAMAN LINK (jokicalm.store)</div>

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

            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              <label style={label}>Ikon sosmed (di bawah bio)</label>
              {form.socialIcons.map((s, i) => (
                <div key={i} style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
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
                    title="Hapus"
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
              ))}
              <button type="button" onClick={addSocial} style={dashedBtn}>
                <Plus size={12} /> TAMBAH IKON
              </button>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
              <label style={label}>Tombol link</label>
              {form.links.map((l, i) => (
                <div
                  key={i}
                  style={{
                    border: `1px solid ${C.border}`,
                    padding: "0.6rem",
                    display: "grid",
                    gap: "0.4rem",
                    opacity: l.isVisible ? 1 : 0.6,
                  }}
                >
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
                  {l.type !== "pricelist" && (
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
                    <div style={{ display: "flex", gap: "0.3rem" }}>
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
                    <div style={{ display: "flex", gap: "0.3rem" }}>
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
                        title="Naik"
                        disabled={saving}
                        onClick={() => moveLink(i, -1)}
                        style={iconBtn()}
                      >
                        <ArrowUp size={13} />
                      </button>
                      <button
                        type="button"
                        title="Turun"
                        disabled={saving}
                        onClick={() => moveLink(i, 1)}
                        style={iconBtn()}
                      >
                        <ArrowDown size={13} />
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
                </div>
              ))}
              <div style={hint}>Simpan link hanya menyimpan isi tombol ini. Untuk urutan dan penghapusan, gunakan SIMPAN di bawah.</div>
              <button type="button" onClick={addLink} style={dashedBtn}>
                <Plus size={12} /> TAMBAH TOMBOL
              </button>
              <div style={hint}>
                Jumlah followers diisi manual lewat teks kecil. Tidak bisa
                otomatis tanpa API resmi Instagram/TikTok.
              </div>
            </div>

            </div>

            <div style={panel}>
            {/* ── Halaman list harga ── */}
            <div style={section}>LIST HARGA</div>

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

            <div>
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                style={{
                  ...mono,
                  background: "transparent",
                  border: `1px solid ${C.yellow}`,
                  color: C.yellow,
                  padding: "0.55rem 1.4rem",
                  fontSize: "0.7rem",
                  fontWeight: 900,
                  letterSpacing: "2px",
                  cursor: saving ? "not-allowed" : "pointer",
                  opacity: saving ? 0.6 : 1,
                }}
              >
                {saving ? "MENYIMPAN..." : "SIMPAN"}
              </button>
            </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default SiteSettingsPage;
