import { useState } from "react";
import { useTheme } from "../../context/ThemeContext";
import { useRateConfigColors, fmtRp, glow } from "./rateConfig.utils";

const AdminFeeSync = ({ seasonId, fee = 0, onSync, loading, error }) => {
  const C = useRateConfigColors();
  const { theme } = useTheme();
  const [confirming, setConfirming] = useState(false);
  const [result, setResult] = useState(null);

  const canSync = fee > 0 && !loading;

  const handleClick = async () => {
    if (!confirming) {
      setConfirming(true);
      return;
    }
    setConfirming(false);
    const res = await onSync(seasonId);
    if (res?.data) setResult(res.data);
  };

  return (
    <div style={{ background: C.panel, border: `1px solid ${C.border}`, overflow: "hidden" }}>
      <div style={{ borderBottom: `1px solid ${C.border}`, padding: "0.65rem 1.25rem", background: "rgba(0,229,255,0.04)" }}>
        <span style={{ fontSize: "0.62rem", fontWeight: 900, letterSpacing: "3px", color: C.cyan, fontFamily: "'Courier New', monospace" }}>
          TERAPKAN FEE KE ORDER LAMA
        </span>
      </div>
      <div style={{ padding: "1.25rem", display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
        <button
          onClick={handleClick}
          disabled={!canSync}
          style={{
            background: canSync ? (confirming ? C.magenta : C.cyan) : "transparent",
            border: `1px solid ${canSync ? (confirming ? C.magenta : C.cyan) : C.muted}`,
            color: canSync ? "#000" : C.muted,
            padding: "0.55rem 1.5rem",
            fontWeight: 900,
            fontSize: "0.75rem",
            cursor: canSync ? "pointer" : "not-allowed",
            fontFamily: "'Courier New', monospace",
            letterSpacing: "1.5px",
            boxShadow: canSync ? glow(theme, `0 0 14px ${C.cyan}40`) : "none",
          }}
        >
          {loading ? "MEMPROSES..." : confirming ? `YAKIN? KLIK LAGI (${fmtRp(fee)})` : "TERAPKAN FEE"}
        </button>
        {confirming && (
          <button
            onClick={() => setConfirming(false)}
            style={{ background: "transparent", border: `1px solid ${C.border}`, color: C.muted, padding: "0.55rem 1rem", fontWeight: 900, fontSize: "0.75rem", cursor: "pointer", fontFamily: "'Courier New', monospace" }}
          >
            BATAL
          </button>
        )}
        <div style={{ fontSize: "0.62rem", color: C.muted, fontFamily: "monospace", letterSpacing: "0.5px", flexBasis: "100%" }}>
          {fee > 0
            ? "Order season ini yang fee adminnya masih Rp0 dan belum dibayar akan diisi sesuai Fee per ID saat ini. Fee yang sudah terisi atau sudah dibayar tidak diubah."
            : "Isi dan simpan FEE PER ID dulu di atas."}
        </div>
        {result && (
          <div style={{ flexBasis: "100%", color: C.cyan, fontSize: "0.7rem", fontFamily: "monospace" }}>
            {result.ordersUpdated > 0
              ? `✓ ${result.ordersUpdated} order diperbarui (upah admin: ${result.inputFeeFixed}, fee ID: ${result.workerFeeFixed}). Refresh halaman data untuk melihat hasilnya.`
              : "Tidak ada order yang perlu diperbarui."}
          </div>
        )}
        {error && <div style={{ flexBasis: "100%", color: C.magenta, fontSize: "0.7rem" }}>{error}</div>}
      </div>
    </div>
  );
};

export default AdminFeeSync;