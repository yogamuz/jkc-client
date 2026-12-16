import { useState } from "react";
import { Pencil } from "lucide-react";
import useSeason from "../../hooks/useSeason";
import { useDataPageColors } from "../../constants/dataPage.constants";

const SeasonNameEditor = ({ season, onSaved }) => {
  const C = useDataPageColors();
  const { update, loading, error } = useSeason();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [label, setLabel] = useState("");

  const inputS = {
    background: C.trackBg,
    border: `1px solid ${C.border}`,
    color: C.text,
    padding: "6px 10px",
    fontSize: "0.8rem",
    fontFamily: "'Courier New', monospace",
    outline: "none",
    width: "100%",
    boxSizing: "border-box",
  };

  const buttonS = {
    background: "transparent",
    border: `1px solid ${C.border}`,
    color: C.muted,
    padding: "6px 10px",
    fontSize: "0.65rem",
    fontWeight: 900,
    cursor: "pointer",
    fontFamily: "'Courier New', monospace",
    display: "flex",
    alignItems: "center",
  };

  const handleOpen = () => {
    setName(season.name || "");
    setLabel(season.label || "");
    setOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    const saved = await update(season.id, {
      name: name.trim(),
      label: label.trim() || `Season ${name.trim()}`,
    });
    if (!saved) return;
    setOpen(false);
    onSaved?.();
  };

  if (!open) {
    return (
      <button type="button" title="Edit nama season" aria-label="Edit nama season" onClick={handleOpen} style={{ ...buttonS, border: "none", padding: "6px", marginRight: "8px" }}>
        <Pencil size={13} />
      </button>
    );
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap", flexBasis: "100%", padding: "0.5rem 1rem 0.75rem 2.5rem" }}>
      <input aria-label="Nama season" placeholder="Nama (S43)" value={name} onChange={(e) => setName(e.target.value.toUpperCase())} style={inputS} autoFocus />
      <input aria-label="Label season" placeholder="Label (Season 43)" value={label} onChange={(e) => setLabel(e.target.value)} style={inputS} />
      <button type="submit" disabled={loading || !name.trim()} style={{ ...buttonS, color: C.cyan, borderColor: C.cyan }}>
        {loading ? "MENYIMPAN..." : "SIMPAN"}
      </button>
      <button type="button" onClick={() => setOpen(false)} style={buttonS}>
        BATAL
      </button>
      {error && <div style={{ flexBasis: "100%", color: C.magenta, fontSize: "0.7rem" }}>{error}</div>}
    </form>
  );
};

export default SeasonNameEditor;