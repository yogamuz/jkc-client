import { Plus } from "lucide-react";
import { mono, fmtRp } from "./spenders.utils";

const SpenderAddPanel = ({ C, name, setName, adding, add, suggestions }) => (
  <div
    style={{
      border: `1px solid ${C.border}`,
      background: C.panel,
      padding: "1rem 1.25rem",
      marginBottom: "1rem",
    }}
  >
    <div className="jc-join" style={{ "--jc-join-border": C.border, width: "100%" }}>
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && add()}
        placeholder="Nama customer"
        maxLength={40}
        style={{
          ...mono,
          flex: "1 1 120px", minWidth: 0,
          background: C.trackBg,
          color: C.text,
          border: `1px solid ${C.border}`,
          padding: "0.5rem 0.7rem",
          fontSize: "0.78rem",
          outline: "none",
        }}
      />
      <button
        type="button"
        onClick={() => add()}
        disabled={adding || !name.trim()}
        style={{
          ...mono,
          background: "transparent",
          border: `1px solid ${C.yellow}`,
          color: C.yellow,
          padding: "0.5rem 1rem",
          fontSize: "0.68rem",
          fontWeight: 900,
          letterSpacing: "1.5px",
          cursor: "pointer",
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
          opacity: adding || !name.trim() ? 0.5 : 1,
        }}
      >
        <Plus size={13} /> TAMBAH
      </button>
    </div>

    {suggestions.length > 0 && (
      <div style={{ marginTop: "0.8rem" }}>
        <div
          style={{
            ...mono,
            fontSize: "0.58rem",
            fontWeight: 900,
            letterSpacing: "1.5px",
            color: C.muted,
            marginBottom: 6,
          }}
        >
          CUSTOMER BELUM PUNYA PROFIL (klik untuk buat)
        </div>
        <div className="jc-join jc-join-fill" style={{ "--jc-join-border": C.border }}>
          {suggestions.slice(0, 12).map((x) => (
            <button
              key={x.name}
              type="button"
              onClick={() => add(x.name)}
              style={{
                ...mono,
                background: "transparent",
                border: `1px solid ${C.cyan}`,
                color: C.cyan,
                padding: "2px 8px",
                fontSize: "0.62rem",
                cursor: "pointer",
              }}
            >
              {x.name} · {fmtRp(x.total)}
            </button>
          ))}
        </div>
      </div>
    )}
  </div>
);

export default SpenderAddPanel;
