// S&K dari dashboard: satu baris teks = satu row
const TermsCard = ({ title, text, cardBg, border, accent }) => {
  const rows = (text || "").split("\n").map((row) => row.trim()).filter(Boolean);
  if (rows.length === 0) return null;
  return (
    <section style={{ marginTop: "1.5rem", padding: "0.9rem 1rem", background: cardBg, border: `1px solid ${border}`, borderRadius: "12px" }}>
      <h2 style={{ margin: "0 0 0.35rem", color: accent, fontSize: "0.8rem", fontWeight: 900, letterSpacing: "1px" }}>{title}</h2>
      <ul style={{ margin: 0, padding: 0, listStyle: "none", fontSize: "0.8rem", lineHeight: 1.6, overflowWrap: "anywhere" }}>
        {rows.map((row, i) => (
          <li key={i} style={{ padding: "0.55rem 0", borderTop: `1px solid ${border}` }}>{row}</li>
        ))}
      </ul>
    </section>
  );
};

export default TermsCard;
