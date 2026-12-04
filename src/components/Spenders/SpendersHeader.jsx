import { glow } from "../DataPages/workers.utils";
import { mono } from "./spenders.utils";

const SpendersHeader = ({ C, theme }) => (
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
      OWNER ONLY · RANKING SEASON AKTIF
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
      Top Spender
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
);

export default SpendersHeader;
