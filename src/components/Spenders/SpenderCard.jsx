import { useState } from "react";
import { Trash2 } from "lucide-react";
import { updateSpender } from "../../services/siteService";
import Toggle from "./Toggle";
import SpenderAvatar from "./SpenderAvatar";
import SpenderSocialsEditor from "./SpenderSocialsEditor";
import { mono, fmtRp, DEFAULT_SOCIALS } from "./spenders.utils";
import { summaryCardValue } from "../ui/summaryCard.styles";

const SpenderCard = ({ s, rank, C, onSaved, onError, onDelete }) => {
  const totalLabel = fmtRp(s.total);
  const [draft, setDraft] = useState({
    name: s.name,
    displayName: s.displayName || "",
    aliases: (s.aliases || []).join(", "),
    socials: s.socials?.length ? s.socials.map((x) => ({ ...x })) : DEFAULT_SOCIALS,
  });
  const [busy, setBusy] = useState(false);

  const input = {
    ...mono,
    background: C.trackBg,
    color: C.text,
    border: `1px solid ${C.border}`,
    padding: "0.4rem 0.55rem",
    fontSize: "0.72rem",
    outline: "none",
    boxSizing: "border-box",
    minWidth: 0,
  };
  const lbl = {
    ...mono,
    fontSize: "0.58rem",
    fontWeight: 900,
    letterSpacing: "1.5px",
    color: C.muted,
    textTransform: "uppercase",
    marginBottom: "4px",
  };

  const run = async (fn, msg) => {
    setBusy(true);
    try {
      await fn();
      onSaved(msg);
    } catch (err) {
      onError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const save = () =>
    run(
      () =>
        updateSpender(s.id, {
          name: draft.name,
          displayName: draft.displayName,
          aliases: draft.aliases.split(",").map((a) => a.trim()).filter(Boolean),
          socials: draft.socials,
        }),
      `${draft.displayName || draft.name} disimpan.`,
    );

  const toggle = (key, val) =>
    run(() => updateSpender(s.id, { [key]: val }), `${s.name} diperbarui.`);

  return (
    <div
      style={{
        border: `1px solid ${C.border}`,
        background: C.panel,
        padding: "1rem",
        opacity: s.isVisible ? 1 : 0.65,
      }}
    >
      <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
        <SpenderAvatar s={s} rank={rank} C={C} run={run} busy={busy} />

        <div style={{ flex: "1 1 260px", minWidth: 0, containerType: "inline-size" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "baseline",
              gap: "0.5rem",
              flexWrap: "wrap",
            }}
          >
            <span style={{ ...mono, fontWeight: 900, color: C.text, fontSize: "1rem" }}>
              {s.displayName || s.name}
              {s.displayName && (
                <span
                  title="Nama di order (hanya terlihat di dashboard)"
                  style={{
                    color: C.muted,
                    opacity: 0.6,
                    fontWeight: 700,
                    fontSize: "0.72rem",
                    marginLeft: "0.5rem",
                  }}
                >
                  ({s.name})
                </span>
              )}
            </span>
            <span style={mono}>
              <span style={{ ...summaryCardValue(totalLabel, { compact: true }), color: C.yellow }}>{totalLabel}</span>{" "}
              <span style={{ color: C.muted, fontSize: "0.62rem", fontWeight: 700 }}>
                · {s.orders} order
              </span>
            </span>
          </div>

          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", margin: "0.6rem 0" }}>
            <Toggle
              C={C}
              on={s.isVisible}
              label="TAMPIL PUBLIK"
              onChange={(v) => toggle("isVisible", v)}
            />
            <Toggle
              C={C}
              on={s.showAmount}
              label="TAMPIL NOMINAL"
              onChange={(v) => toggle("showAmount", v)}
            />
          </div>

          <div style={{ display: "grid", gap: "0.6rem" }}>
            <div>
              <div style={lbl}>Nama tampil di halaman publik</div>
              <input
                value={draft.displayName}
                onChange={(e) => setDraft({ ...draft, displayName: e.target.value })}
                placeholder={`kosong = pakai "${draft.name}"`}
                maxLength={40}
                style={{ ...input, width: "100%" }}
              />
            </div>
            <div>
              <div style={lbl}>Nama di order (untuk pencocokan, tidak tampil publik)</div>
              <input
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                maxLength={40}
                style={{ ...input, width: "100%", opacity: 0.7 }}
              />
            </div>
            <div>
              <div style={lbl}>Alias nama di order (pisah koma)</div>
              <input
                value={draft.aliases}
                onChange={(e) => setDraft({ ...draft, aliases: e.target.value })}
                placeholder="contoh: BUDI, BUDI S, KAK BUDI"
                style={{ ...input, width: "100%" }}
              />
            </div>
            <SpenderSocialsEditor
              socials={draft.socials}
              setDraft={setDraft}
              C={C}
              input={input}
              lbl={lbl}
            />
          </div>

          <div className="jc-join" style={{ "--jc-join-border": C.border, marginTop: "0.8rem" }}>
            <button
              type="button"
              onClick={save}
              disabled={busy}
              style={{
                ...mono,
                background: "transparent",
                border: `1px solid ${C.yellow}`,
                color: C.yellow,
                padding: "0.4rem 1.1rem",
                fontSize: "0.65rem",
                fontWeight: 900,
                letterSpacing: "1.5px",
                cursor: busy ? "not-allowed" : "pointer",
                opacity: busy ? 0.6 : 1,
              }}
            >
              SIMPAN
            </button>
            <button
              type="button"
              onClick={() => onDelete(s)}
              disabled={busy}
              title="Hapus spender"
              style={{
                background: "transparent",
                border: "1px solid #ff6b6b",
                color: "#ff6b6b",
                padding: "0.4rem 0.7rem",
                cursor: "pointer",
              }}
            >
              <Trash2 size={13} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SpenderCard;
