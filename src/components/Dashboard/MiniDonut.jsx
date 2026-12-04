/** Mini donut untuk status order */
const MiniDonut = ({ slices, C }) => {
  if (!slices?.length) return null;
  const total = slices.reduce((s, x) => s + x.value, 0);
  if (total === 0) return null;

  let cumul = 0;
  const gradient = slices
    .map((s) => {
      const pct = (s.value / total) * 100;
      const from = cumul;
      cumul += pct;
      return `${s.color} ${from.toFixed(1)}% ${cumul.toFixed(1)}%`;
    })
    .join(", ");

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "1rem",
        flexWrap: "wrap",
      }}
    >
      <div
        style={{
          width: "72px",
          height: "72px",
          borderRadius: "50%",
          background: `conic-gradient(${gradient})`,
          flexShrink: 0,
        }}
      />
      <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
        {slices.map((s, i) => (
          <div
            key={i}
            style={{ display: "flex", alignItems: "center", gap: "5px" }}
          >
            <div
              style={{
                width: "6px",
                height: "6px",
                background: s.color,
                flexShrink: 0,
              }}
            />
            <span
              style={{
                fontSize: "0.6rem",
                fontFamily: "monospace",
                color: C.muted,
              }}
            >
              {s.label}
            </span>
            <span
              style={{
                fontSize: "0.6rem",
                fontFamily: "monospace",
                color: C.text,
                marginLeft: "auto",
                paddingLeft: "6px",
              }}
            >
              {s.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MiniDonut;
