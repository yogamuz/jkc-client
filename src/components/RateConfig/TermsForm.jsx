import { useState, useEffect } from "react";
import { getSiteSettings, updateSiteSettings } from "../../services/siteService";
import { Skeleton } from "../ui/Skeleton";
import Toast from "../ui/Toast";
import { useRateConfigColors, getInputS } from "./rateConfig.utils";

const MAX_LENGTH = 1000;

// S&K per kategori. Tetap terpasang saat pindah kategori supaya teks yang belum disimpan tidak hilang.
const TermsForm = ({ termKey, title }) => {
  const C = useRateConfigColors();
  const [terms, setTerms] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notif, setNotif] = useState("");

  useEffect(() => {
    let active = true;
    getSiteSettings()
      .then((res) => { if (active) setTerms(res.data.terms || {}); })
      .catch((err) => {
        if (!active) return;
        setLoadFailed(true);
        setError(err.message);
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const value = terms[termKey] || "";

  const handleSave = async () => {
    setSaving(true);
    setError("");
    try {
      const res = await updateSiteSettings({ terms: { [termKey]: value } });
      const saved = res.data.terms?.[termKey];
      if (saved === undefined) throw new Error("S&K belum tersimpan. Server belum diperbarui.");
      setTerms((prev) => ({ ...prev, [termKey]: saved }));
      setNotif(`S&K ${title} tersimpan`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const mono = { fontFamily: "'Courier New', monospace" };
  const disabled = saving || loadFailed;

  return (
    <div style={{ background: C.panel, border: `1px solid ${C.border}` }}>
      <div
        style={{
          ...mono,
          borderBottom: `1px solid ${C.border}`,
          padding: "0.65rem 1.25rem",
          background: "rgba(255,230,0,0.04)",
          fontSize: "0.62rem",
          fontWeight: 900,
          letterSpacing: "3px",
          color: C.yellow,
        }}
      >
        S&K {title}
      </div>
      <div style={{ padding: "1.25rem", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
        {loading ? (
          <Skeleton h={110} />
        ) : (
          <textarea
            aria-label={`S&K ${title}`}
            value={value}
            onChange={(e) => {
              const text = e.target.value;
              setTerms((prev) => ({ ...prev, [termKey]: text }));
            }}
            disabled={loadFailed}
            rows={5}
            maxLength={MAX_LENGTH}
            style={{ ...getInputS(C), resize: "vertical", lineHeight: 1.5 }}
          />
        )}
        <div style={{ fontSize: "0.62rem", color: C.muted, fontFamily: "monospace", letterSpacing: "0.5px" }}>
          <span>Tampil di bawah harga pada pricelist. Setiap baris (Enter) jadi satu row. Kosong = tidak ditampilkan.</span>{" "}
          <span>({value.length}/{MAX_LENGTH})</span>
        </div>
        {error && <div role="alert" style={{ ...mono, fontSize: "0.72rem", color: "#ff6b6b" }}>{error}</div>}
        <Toast text={notif} onClose={() => setNotif("")} />
        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <button
            type="button"
            onClick={handleSave}
            disabled={loading || disabled}
            style={{
              ...mono,
              background: disabled ? "transparent" : C.yellow,
              border: `1px solid ${disabled ? C.muted : C.yellow}`,
              color: disabled ? C.muted : "#000",
              padding: "0.5rem 1.75rem",
              fontWeight: 900,
              fontSize: "0.8rem",
              letterSpacing: "2px",
              cursor: disabled ? "not-allowed" : "pointer",
            }}
          >
            {saving ? "MENYIMPAN..." : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default TermsForm;
