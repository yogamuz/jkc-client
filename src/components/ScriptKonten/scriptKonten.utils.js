export const createBubble = (from) => ({
  id: crypto.randomUUID(),
  side: from?.side === "in" ? "out" : "in", // bergantian dengan bubble sebelumnya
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

export const hasContent = ({ contact, bubbles }) => Boolean(contact.trim()) || bubbles.some((b) => b.text.trim());

const BUBBLE_KEYS = ["id", "side", "time", "text", "replyTo", "deletedAt"];
export const sameDraft = (a, b) =>
  a.contact === b.contact &&
  a.bubbles.length === b.bubbles.length &&
  a.bubbles.every((x, i) => BUBBLE_KEYS.every((key) => x[key] === b.bubbles[i][key]));

// Font bawaan PDF hanya punya huruf Latin; emoji ditulis [U+1F602] supaya tidak hilang.
const PENGGANTI = { "–": "-", "—": "-", "…": "...", "‘": "'", "’": "'", "“": '"', "”": '"' };
export const toPdfText = (text) =>
  [...text]
    .map((ch) => PENGGANTI[ch] || (/[\x20-\x7e\xa0-\xff]/.test(ch) ? ch : `[U+${ch.codePointAt(0).toString(16).toUpperCase()}]`))
    .join("");

const filledBubbles = (bubbles) => bubbles.filter((b) => !b.deletedAt && b.text.trim());

// Satu baris script; titik di akhir kalimat dipecah jadi bubble baru saat render (edit/ATURAN.md). Contoh:
// #8 out 08:58 [re: #5 seriusan bukan?]: yah bkn lah anjrot
export const toScriptLines = (bubbles) => {
  const filled = filledBubbles(bubbles);
  const numberOf = new Map(filled.map((b, i) => [b.id, i + 1]));
  return filled.map((b, i) => {
    const target = numberOf.has(b.replyTo) && filled[numberOf.get(b.replyTo) - 1];
    const re = target ? ` [re: #${numberOf.get(target.id)} ${target.text.trim()}]` : "";
    return `#${i + 1} ${b.side} ${b.time}${re}: ${b.text.trim()}`;
  });
};

// Dipakai export dan indikator halaman, jadi batas page di layar sama persis dengan PDF.
// pageStarts: id bubble pertama di tiap page baru -> nomor page.
export const buildScriptPdf = async (contact, bubbles) => {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const margin = 56;
  const lineHeight = 16;
  const bottom = doc.internal.pageSize.getHeight() - margin;
  const width = doc.internal.pageSize.getWidth() - margin * 2;
  const filled = filledBubbles(bubbles);
  const pageStarts = new Map();
  let y = margin;
  doc.setFont("courier", "normal");
  doc.setFontSize(11);
  [`kontak: ${contact}`, ...toScriptLines(bubbles)].forEach((line, i) => {
    const rows = doc.splitTextToSize(toPdfText(line), width);
    if (y + rows.length * lineHeight > bottom && y > margin) {
      doc.addPage();
      y = margin;
      pageStarts.set(filled[i - 1].id, doc.getNumberOfPages());
    }
    doc.text(rows, margin, y, { lineHeightFactor: lineHeight / 11 });
    y += rows.length * lineHeight + 6;
  });
  return { doc, pageStarts, pages: doc.getNumberOfPages() };
};

export const exportScriptPdf = async (contact, bubbles) => {
  const { doc } = await buildScriptPdf(contact, bubbles);
  doc.save(`${contact.replace(/[\\/:*?"<>|]/g, "-")}.pdf`);
};
