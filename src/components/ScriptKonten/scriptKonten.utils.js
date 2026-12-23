export const createBubble = (from) => ({
  id: crypto.randomUUID(),
  side: from?.side || "in",
  time: from?.time || "08:00",
  text: "",
  replyTo: "",
});

// Bubble yang dihapus tetap di daftar dengan deletedAt, jadi posisi dan reply-nya kembali persis saat di-restore.
// Baris kosong langsung dibuang karena tidak ada isinya.
export const softDelete = (bubbles, ids, deletedAt) =>
  bubbles
    .filter((b) => !ids.has(b.id) || b.text.trim())
    .map((b) => (ids.has(b.id) ? { ...b, deletedAt } : b));

export const restoreBubbles = (bubbles, ids) =>
  bubbles.map((b) => (ids.has(b.id) ? { ...b, deletedAt: undefined } : b));

export const purgeBubbles = (bubbles, ids) =>
  bubbles
    .filter((b) => !ids.has(b.id))
    .map((b) => (ids.has(b.replyTo) ? { ...b, replyTo: "" } : b));

// Font bawaan PDF hanya punya huruf Latin; emoji ditulis [U+1F602] supaya tidak hilang.
const PENGGANTI = { "–": "-", "—": "-", "…": "...", "‘": "'", "’": "'", "“": '"', "”": '"' };
export const toPdfText = (text) =>
  [...text]
    .map((ch) => PENGGANTI[ch] || (/[\x20-\x7e\xa0-\xff]/.test(ch) ? ch : `[U+${ch.codePointAt(0).toString(16).toUpperCase()}]`))
    .join("");

// Satu baris script; titik di akhir kalimat dipecah jadi bubble baru saat render (edit/ATURAN.md). Contoh:
// #8 out 08:58 [re: #5 seriusan bukan?]: yah bkn lah anjrot
export const toScriptLines = (bubbles) => {
  const filled = bubbles.filter((b) => !b.deletedAt && b.text.trim());
  const numberOf = new Map(filled.map((b, i) => [b.id, i + 1]));
  return filled.map((b, i) => {
    const target = numberOf.has(b.replyTo) && filled[numberOf.get(b.replyTo) - 1];
    const re = target ? ` [re: #${numberOf.get(target.id)} ${target.text.trim()}]` : "";
    return `#${i + 1} ${b.side} ${b.time}${re}: ${b.text.trim()}`;
  });
};

export const exportScriptPdf = async (contact, bubbles) => {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const margin = 56;
  const lineHeight = 16;
  const bottom = doc.internal.pageSize.getHeight() - margin;
  const width = doc.internal.pageSize.getWidth() - margin * 2;
  let y = margin;
  doc.setFont("courier", "normal");
  doc.setFontSize(11);
  [`kontak: ${contact}`, ...toScriptLines(bubbles)].forEach((line) => {
    const rows = doc.splitTextToSize(toPdfText(line), width);
    if (y + rows.length * lineHeight > bottom && y > margin) {
      doc.addPage();
      y = margin;
    }
    doc.text(rows, margin, y, { lineHeightFactor: lineHeight / 11 });
    y += rows.length * lineHeight + 6;
  });
  doc.save(`${contact.replace(/[\\/:*?"<>|]/g, "-")}.pdf`);
};
