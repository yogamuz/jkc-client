import { mono } from "./spenders.utils";

const Toggle = ({ on, onChange, label, C }) => (
  <button
    type="button"
    onClick={() => onChange(!on)}
    style={{
      ...mono,
      background: "transparent",
      border: `1px solid ${on ? C.green : C.muted}`,
      color: on ? C.green : C.muted,
      padding: "3px 10px",
      fontSize: "0.6rem",
      fontWeight: 900,
      letterSpacing: "1px",
      cursor: "pointer",
      whiteSpace: "nowrap",
    }}
  >
    {label}: {on ? "ON" : "OFF"}
  </button>
);

export default Toggle;
