import { useState } from "react";
import { ImagePlus, Plus, Trash2 } from "lucide-react";
import LinkIconPicker from "./LinkIconPicker";

// Ikon siap pakai; ikon lain diupload langsung dari dashboard
const PRESET_ICONS = [
  { url: "/assets/icon-1-game.svg", label: "1 Game" },
  { url: "/assets/icon-6-game.svg", label: "6 Game" },
  { url: "/assets/icon-mainin-akun.svg", label: "Mainin Akun" },
  { url: "/assets/icon-end-live.svg", label: "End Live" },
  { url: "/assets/icon-live.svg", label: "Live" },
];

// Deskripsi tetap satu teks (satu baris = satu "\n"); icons[k] adalah ikon untuk baris ke-k.
const DescriptionLinesEditor = ({ description, icons, onChange, maxLength, disabled, colors: C, inputStyle, buttonStyle }) => {
  const [openRow, setOpenRow] = useState(null);
  const rows = description.split(/\r?\n/).map((text, k) => ({ text, icon: icons[k] || "" }));

  const save = (next) => onChange(next.map((r) => r.text).join("\n"), next.map((r) => r.icon));
  const setRow = (k, patch) => save(rows.map((r, idx) => (idx === k ? { ...r, ...patch } : r)));
  const removeRow = (k) => {
    setOpenRow(null);
    save(rows.length > 1 ? rows.filter((_, idx) => idx !== k) : [{ text: "", icon: "" }]);
  };

  const squareBtn = {
    background: "transparent",
    border: `1px solid ${C.border}`,
    color: C.muted,
    cursor: "pointer",
    padding: 0,
    width: 36,
    minHeight: 36,
    flexShrink: 0,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
  };

  return (
    <div style={{ display: "grid", gap: "0.4rem" }}>
      {rows.map((r, k) => (
        <div key={k} style={{ display: "grid", gap: "0.4rem" }}>
          <div style={{ display: "flex", gap: "0.4rem" }}>
            <button
              type="button"
              title="Pilih ikon baris"
              aria-label="Pilih ikon baris"
              aria-expanded={openRow === k}
              disabled={disabled}
              onClick={() => setOpenRow(openRow === k ? null : k)}
              style={{ ...squareBtn, borderColor: openRow === k ? C.cyan : C.border }}
            >
              {r.icon ? (
                <img src={r.icon} alt="" width={24} height={24} style={{ objectFit: "contain" }} />
              ) : (
                <ImagePlus size={15} aria-hidden="true" />
              )}
            </button>
            <input
              value={r.text}
              onChange={(e) => setRow(k, { text: e.target.value })}
              placeholder="mis: 6 Game: 50K"
              aria-label="Teks baris deskripsi"
              maxLength={Math.max(0, maxLength - description.length + r.text.length)}
              style={{ ...inputStyle, flex: 1, minWidth: 0 }}
            />
            <button
              type="button"
              title="Hapus baris"
              aria-label="Hapus baris"
              disabled={disabled}
              onClick={() => removeRow(k)}
              style={{ ...squareBtn, color: "#ff6b6b" }}
            >
              <Trash2 size={13} aria-hidden="true" />
            </button>
          </div>
          {openRow === k && (
            <LinkIconPicker
              iconUrl={r.icon}
              onChange={(icon) => setRow(k, { icon })}
              disabled={disabled}
              buttonStyle={buttonStyle}
            >
              {PRESET_ICONS.map((p) => (
                <button
                  key={p.url}
                  type="button"
                  title={p.label}
                  aria-label={p.label}
                  aria-pressed={r.icon === p.url}
                  disabled={disabled}
                  onClick={() => setRow(k, { icon: p.url })}
                  style={{ ...squareBtn, borderColor: r.icon === p.url ? C.cyan : C.border }}
                >
                  <img src={p.url} alt="" width={24} height={24} />
                </button>
              ))}
            </LinkIconPicker>
          )}
        </div>
      ))}
      <button
        type="button"
        disabled={disabled || description.length >= maxLength}
        onClick={() => save([...rows, { text: "", icon: "" }])}
        style={buttonStyle}
      >
        <Plus size={12} /> TAMBAH BARIS
      </button>
    </div>
  );
};

export default DescriptionLinesEditor;
