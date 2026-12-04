/** Mini vertical bar chart untuk preview */
const MiniVBar = ({ data, colorKey, C }) => {
  if (!data?.length)
    return (
      <div
        style={{
          color: C.dim,
          fontFamily: "monospace",
          fontSize: "0.65rem",
          letterSpacing: "2px",
          padding: "0.5rem 0",
        }}
      >
        NO DATA
      </div>
    );
  const max = Math.max(...data.map((d) => d.omset), 1);
  return (
    <div
      style={{
        display: "flex",
        alignItems: "flex-end",
        gap: "3px",
        height: "80px",
        overflowX: "auto",
      }}
    >
      {data.map((d, i) => (
        <div
          key={i}
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "2px",
            minWidth: "22px",
            flex: "1 0 22px",
          }}
        >
          <div
            style={{
              width: "100%",
              height: `${Math.max((d.omset / max) * 68, d.omset > 0 ? 3 : 0)}px`,
              background: colorKey,
              opacity: 0.85,
              boxShadow: `0 0 4px ${colorKey}40`,
            }}
          />
          <div
            style={{
              fontSize: "0.42rem",
              color: C.muted,
              fontFamily: "monospace",
              writingMode: "vertical-rl",
              transform: "rotate(180deg)",
              lineHeight: 1,
              maxHeight: "28px",
              overflow: "hidden",
            }}
          >
            {d.label}
          </div>
        </div>
      ))}
    </div>
  );
};

export default MiniVBar;
