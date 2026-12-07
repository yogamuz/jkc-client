export const summaryCardValue = (value, { compact = false } = {}) => {
  const text = typeof value === "string" || typeof value === "number" ? String(value) : "";
  const isAmount = /^-?Rp/u.test(text);
  const preferredSize = isAmount
    ? "clamp(0.75rem, 9.5cqw, 1.5rem)"
    : compact
      ? "clamp(0.75rem, 10cqw, 1.25rem)"
      : "clamp(1.4rem, 5vw, 2.2rem)";
  // Courier New uses about 0.6em per character. Cap the size to the card's content width.
  const fitSize = text.length ? `${160 / text.length}cqw` : null;

  return {
    fontSize: fitSize ? `min(${preferredSize}, ${fitSize})` : preferredSize,
    fontWeight: 900,
    fontFamily: "'Courier New', monospace",
    lineHeight: 1,
    whiteSpace: "nowrap",
    letterSpacing: isAmount || compact ? "-0.5px" : "-2px",
  };
};
