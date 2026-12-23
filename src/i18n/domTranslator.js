// Penerjemah tampilan dashboard (ID -> EN) tanpa mengubah komponen satu per satu.
// Cara kerja: setelah React menggambar, teks & atribut (placeholder/title/aria-label)
// yang ada di kamus diganti ke bahasa Inggris. Teks asli disimpan supaya bisa
// dikembalikan, dan kalau React mengubah teksnya, teks baru ikut diterjemahkan.
// Yang TIDAK disentuh: isi input/textarea (data ketikan), <option> tanpa atribut
// value (nilainya diambil dari teks), dan elemen ber-atribut data-i18n-skip.
import { DICT, WORDS, PATTERNS } from "./en.js";

const ATTRS = ["placeholder", "title", "aria-label", "data-label"]; // data-label: judul kolom tabel order di HP
const SKIP_TAGS = new Set(["SCRIPT", "STYLE", "TEXTAREA", "CODE", "PRE"]);
const WORD_RE = new RegExp(`\\b(${Object.keys(WORDS).sort((a, b) => b.length - a.length).join("|")})\\b`, "g");
const DATE_ONLY_RE = new RegExp(
  `^[\\d\\s.,:/–\\-()]*(?:(?:${Object.keys(WORDS).join("|")})[\\d\\s.,:/–\\-()]*)+$`,
);

// Terjemahkan satu teks (tanpa spasi di ujung). null = tidak ada terjemahan.
export const translateText = (text) => {
  const key = text.replace(/\s+/g, " ").trim();
  if (!key || !/[A-Za-z]/.test(key)) return null;
  if (Object.prototype.hasOwnProperty.call(DICT, key)) return DICT[key];
  for (const [re, fn] of PATTERNS) {
    const m = key.match(re);
    if (!m) continue;
    const out = fn((s) => translateText(s) ?? s, m);
    if (out != null) return out;
  }
  if (DATE_ONLY_RE.test(key)) return key.replace(WORD_RE, (w) => WORDS[w]);
  return null;
};

// Pertahankan spasi di awal/akhir teks asli
const withSpacing = (original, translated) =>
  original.match(/^\s*/)[0] + translated + original.match(/\s*$/)[0];

const shouldSkip = (el) => {
  for (let node = el; node; node = node.parentElement) {
    if (SKIP_TAGS.has(node.tagName) || node.isContentEditable) return true;
    if (node.hasAttribute?.("data-i18n-skip")) return true;
    if (node.tagName === "OPTION" && !node.hasAttribute("value")) return true;
  }
  return false;
};

export const createDomTranslator = (root = document.body) => {
  const texts = new WeakMap(); // Text node -> { orig, tr }
  const attrs = new WeakMap(); // Element -> { [attr]: { orig, tr } }
  let observer = null;

  const translateTextNode = (node) => {
    const record = texts.get(node);
    const current = node.nodeValue;
    if (record && current === record.tr) return; // hasil terjemahan kita sendiri
    if (!node.parentElement || shouldSkip(node.parentElement)) return;
    const tr = translateText(current);
    if (tr == null) { texts.delete(node); return; }
    const value = withSpacing(current, tr);
    texts.set(node, { orig: current, tr: value });
    if (value !== current) node.nodeValue = value;
  };

  const translateAttrs = (el) => {
    if (shouldSkip(el)) return;
    ATTRS.forEach((name) => {
      if (!el.hasAttribute(name)) return;
      const current = el.getAttribute(name);
      const saved = attrs.get(el) || {};
      if (saved[name] && current === saved[name].tr) return;
      const tr = translateText(current);
      if (tr == null) { delete saved[name]; attrs.set(el, saved); return; }
      saved[name] = { orig: current, tr };
      attrs.set(el, saved);
      if (tr !== current) el.setAttribute(name, tr);
    });
  };

  const walk = (node) => {
    if (node.nodeType === Node.TEXT_NODE) return translateTextNode(node);
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    translateAttrs(node);
    const tw = document.createTreeWalker(node, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    for (let n = tw.nextNode(); n; n = tw.nextNode()) {
      if (n.nodeType === Node.TEXT_NODE) translateTextNode(n);
      else translateAttrs(n);
    }
  };

  const restore = () => {
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    for (let n = tw.currentNode; n; n = tw.nextNode()) {
      if (n.nodeType === Node.TEXT_NODE) {
        const r = texts.get(n);
        if (r && n.nodeValue === r.tr) n.nodeValue = r.orig;
        texts.delete(n);
      } else {
        const saved = attrs.get(n);
        if (!saved) continue;
        Object.entries(saved).forEach(([name, r]) => {
          if (n.getAttribute(name) === r.tr) n.setAttribute(name, r.orig);
        });
        attrs.delete(n);
      }
    }
  };

  return {
    start() {
      if (observer) return;
      walk(root);
      observer = new MutationObserver((mutations) => {
        for (const m of mutations) {
          if (m.type === "childList") m.addedNodes.forEach(walk);
          else if (m.type === "characterData") translateTextNode(m.target);
          else if (m.type === "attributes") translateAttrs(m.target);
        }
      });
      observer.observe(root, {
        childList: true, subtree: true, characterData: true,
        attributes: true, attributeFilter: ATTRS,
      });
    },
    stop() {
      if (!observer) return;
      observer.disconnect();
      observer = null;
      restore();
    },
  };
};
