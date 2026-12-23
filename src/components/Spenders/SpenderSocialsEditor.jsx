import { X } from "lucide-react";
import { mono } from "./spenders.utils";

const SpenderSocialsEditor = ({ socials, setDraft, C, input, lbl }) => {
  const setSocial = (i, key, val) =>
    setDraft((d) => ({
      ...d,
      socials: d.socials.map((x, idx) => (idx === i ? { ...x, [key]: val } : x)),
    }));

  return (
    <div>
      <div style={lbl}>Sosmed</div>
      {socials.map((soc, i) => (
        <div key={i} className="jc-join" style={{ "--jc-join-border": C.border, flexWrap: "nowrap", width: "100%", marginBottom: "0.4rem" }}>
          <input
            value={soc.platform}
            onChange={(e) => setSocial(i, "platform", e.target.value)}
            placeholder="Platform"
            style={{ ...input, width: "28%" }}
          />
          <input
            value={soc.url}
            onChange={(e) => setSocial(i, "url", e.target.value)}
            placeholder="https://..."
            style={{ ...input, flex: 1, minWidth: 0 }}
          />
          <button
            type="button"
            title="Hapus sosmed"
            onClick={() =>
              setDraft((d) => ({
                ...d,
                socials: d.socials.filter((_, idx) => idx !== i),
              }))
            }
            style={{
              background: "transparent",
              border: `1px solid ${C.border}`,
              color: C.muted,
              cursor: "pointer", flexShrink: 0, padding: "0 10px",
            }}
          >
            <X size={12} />
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() =>
          setDraft((d) => ({ ...d, socials: [...d.socials, { platform: "", url: "" }] }))
        }
        style={{
          ...mono,
          background: "transparent",
          border: `1px dashed ${C.cyan}`,
          color: C.cyan,
          padding: "3px 10px",
          fontSize: "0.6rem",
          fontWeight: 900,
          cursor: "pointer",
        }}
      >
        + TAMBAH PLATFORM
      </button>
    </div>
  );
};

export default SpenderSocialsEditor;
