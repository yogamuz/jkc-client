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
    .map((b) => (ids.has(b.replyTo) ? { ...b, replyTo: "", replyPart: 0 } : b));

export const hasContent = ({ contact, bubbles }) => Boolean(contact.trim()) || bubbles.some((b) => b.text.trim());

const BUBBLE_KEYS = ["id", "side", "time", "text", "replyTo", "replyPart", "deletedAt"];
export const sameDraft = (a, b) =>
  a.contact === b.contact &&
  JSON.stringify(a.usedContacts || []) === JSON.stringify(b.usedContacts || []) &&
  a.bubbles.length === b.bubbles.length &&
  a.bubbles.every((x, i) => BUBBLE_KEYS.every((key) => (x[key] || "") === (b.bubbles[i][key] || "")));

// Font bawaan PDF hanya punya huruf Latin; emoji ditulis [U+1F602] supaya tidak hilang.
const PENGGANTI = { "–": "-", "—": "-", "…": "...", "‘": "'", "’": "'", "“": '"', "”": '"' };
export const toPdfText = (text) =>
  [...text]
    .map((ch) => PENGGANTI[ch] || (/[\x20-\x7e\xa0-\xff]/.test(ch) ? ch : `[U+${ch.codePointAt(0).toString(16).toUpperCase()}]`))
    .join("");

const filledBubbles = (bubbles) => bubbles.filter((b) => !b.deletedAt && b.text.trim());

// Titik di akhir kata = bubble baru; "15.000" dan "..." tidak memisah. Harus sama dengan pecah() di edit/render_chat.py.
export const splitParts = (text) =>
  text
    .replace(/(^|[^.])\.(?=\s|$)/g, "$1\n")
    .split("\n")
    .map((part) => part.trim())
    .filter(Boolean);

// Nama pengirim di kertas & PDF; data tetap in/out. Dibaca edit/render_chat.py.
export const speaker = (b) => ({ in: "cust", out: "me", mono: "monolog" })[b.side];

// Monolog = narasi di luar chat: tanpa nomor, jam, dan reply, jadi nomor chat tidak bergeser.
export const isMono = (b) => b.side === "mono";

// Satu baris script; titik di akhir kalimat dipecah jadi bubble baru saat render (edit/ATURAN.md). Contoh:
// #8 me 08:58 [re: #5 seriusan bukan?]: yah bkn lah anjrot
// [monolog]: jadi ceritanya gini
export const toScriptLines = (bubbles) => {
  const filled = filledBubbles(bubbles);
  const chats = filled.filter((b) => !isMono(b));
  const numberOf = new Map(chats.map((b, i) => [b.id, i + 1]));
  return filled.map((b) => {
    if (isMono(b)) return `[${speaker(b)}]: ${b.text.trim()}`;
    const target = numberOf.has(b.replyTo) && chats[numberOf.get(b.replyTo) - 1];
    const quote = target && ((b.replyPart && splitParts(target.text)[b.replyPart]) || target.text.trim());
    const re = target ? ` [re: #${numberOf.get(target.id)} ${quote}]` : "";
    return `#${numberOf.get(b.id)} ${speaker(b)} ${b.time}${re}: ${b.text.trim()}`;
  });
};

// Naskah untuk rekam suara: hanya siapa dan isinya. Emoji dibuang karena tidak dibaca. Contoh:
// me: yah bkn lah anjrot
export const toAudioLines = (bubbles) =>
  filledBubbles(bubbles)
    .map((b) => [speaker(b), toPdfText(b.text).replace(/\[U\+[0-9A-F]+\]/g, "").replace(/\s+/g, " ").trim()])
    .filter(([, text]) => text)
    .map(([who, text]) => `${who}: ${text}`);

// breaks: nomor urut baris pertama di tiap page baru -> nomor page. sheets: isi tiap page, untuk preview.
// left: perkiraan berapa baris lagi yang muat di page terakhir, dari rata-rata tinggi baris script ini.
const layoutPdf = async (lines, { fontSize, lineHeight, gap }) => {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  doc.setDisplayMode("original"); // buka di zoom 100%; bawaan jsPDF selebar layar, hurufnya jadi raksasa di laptop
  const margin = 56;
  const bottom = doc.internal.pageSize.getHeight() - margin;
  const width = doc.internal.pageSize.getWidth() - margin * 2;
  const breaks = new Map();
  const sheets = [[]];
  let used = 0;
  let y = margin;
  doc.setFont("courier", "normal");
  doc.setFontSize(fontSize);
  lines.forEach((line, i) => {
    const rows = doc.splitTextToSize(toPdfText(line), width);
    const height = rows.length * lineHeight + gap;
    if (y + rows.length * lineHeight > bottom && y > margin) {
      doc.addPage();
      y = margin;
      breaks.set(i, doc.getNumberOfPages());
      sheets.push([]);
    }
    sheets.at(-1).push(toPdfText(line));
    doc.text(rows, margin, y, { lineHeightFactor: lineHeight / fontSize });
    y += height;
    used += height;
  });
  const left = Math.max(0, Math.floor((bottom + gap - y) / (used / lines.length)));
  const columns = Math.floor(width / (fontSize * 0.6)); // lebar huruf Courier = 0.6 ukuran font
  return { doc, breaks, sheets, left, columns };
};

const pdfName = (contact) => contact.replace(/[\\/:*?"<>|]/g, "-");

// Dipakai export dan indikator halaman, jadi batas page di layar sama persis dengan PDF.
// pageStarts: id bubble pertama di tiap page baru -> nomor page.
export const buildScriptPdf = async (contact, bubbles) => {
  const filled = filledBubbles(bubbles);
  const { breaks, ...pdf } = await layoutPdf([`kontak: ${contact}`, ...toScriptLines(bubbles)], { fontSize: 11, lineHeight: 16, gap: 6 });
  const pageStarts = new Map([...breaks].map(([i, page]) => [filled[i - 1].id, page]));
  return { ...pdf, pageStarts, pages: pdf.sheets.length, fileName: `${pdfName(contact)}.pdf` };
};

export const buildAudioPdf = async (contact, bubbles) => {
  const pdf = await layoutPdf(toAudioLines(bubbles), { fontSize: 12, lineHeight: 16, gap: 8 });
  return { ...pdf, fileName: `${pdfName(contact)}-audio.pdf` };
};
