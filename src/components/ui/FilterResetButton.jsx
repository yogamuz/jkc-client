import { RotateCcw } from "lucide-react";

// Tombol reset filter (ikon saja), dipakai di semua filter bar.
const FilterResetButton = ({ C, onClick, size = 34, title = "Reset filter" }) => (
  <button type="button" onClick={onClick} title={title} aria-label={title} style={{
    background: "transparent", border: `1px solid ${C.magenta}`, color: C.magenta, width: size, height: size,
    flexShrink: 0, padding: 0, cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center",
  }}>
    <RotateCcw size={14} strokeWidth={2.25} aria-hidden="true" />
  </button>
);

export default FilterResetButton;
