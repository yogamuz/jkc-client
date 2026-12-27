// Cek cepat format export: node src/components/ScriptKonten/scriptKonten.check.js
import assert from "node:assert/strict";
import { buildAudioPdf, buildScriptPdf, createBubble, hasContent, purgeBubbles, restoreBubbles, sameDraft, softDelete, splitParts, toAudioLines, toPdfText, toScriptLines } from "./scriptKonten.utils.js";

const pertama = createBubble();
const kedua = createBubble({ ...pertama, time: "09:15" });
assert.deepEqual([pertama.side, kedua.side, kedua.time, createBubble(kedua).side], ["in", "out", "09:15", "in"]);

const b = (id, side, time, text, replyTo = "") => ({ id, side, time, text, replyTo });

assert.deepEqual(
  toScriptLines([
    b("a", "in", "08:56", "seriusan bukan? "),
    b("kosong", "in", "08:57", "  "),
    b("c", "out", "08:58", "yah bkn lah", "a"),
    b("d", "out", "08:59", "ok", "kosong"),
  ]),
  ["#1 cust 08:56: seriusan bukan?", "#2 me 08:58 [re: #1 seriusan bukan?]: yah bkn lah", "#3 me 08:59: ok"],
);
const denganMono = [b("m", "mono", "08:00", "jadi gini"), b("a", "in", "08:00", "satu"), b("n", "mono", "08:00", "terus", "a"), b("c", "out", "08:01", "dua", "a"), b("d", "in", "08:02", "tiga", "m")];
assert.deepEqual(toScriptLines(denganMono), ["[monolog]: jadi gini", "#1 cust 08:00: satu", "[monolog]: terus", "#2 me 08:01 [re: #1 satu]: dua", "#3 cust 08:02: tiga"]);
assert.deepEqual(toAudioLines(denganMono), ["monolog: jadi gini", "cust: satu", "monolog: terus", "me: dua", "cust: tiga"]);
assert.deepEqual(splitParts("ini punya gua? iya gua. bego lu"), ["ini punya gua? iya gua", "bego lu"]);
assert.deepEqual(splitParts("hmm... 15.000 ya. . oke.. sip."), ["hmm... 15.000 ya", "oke.. sip"]);
const mmktik = b("a", "in", "08:56", "mau order. masa berjanda. ke mmktik brapa");
assert.deepEqual(
  toScriptLines([mmktik, { ...b("c", "out", "08:58", "murah", "a"), replyPart: 2 }, { ...b("d", "out", "08:59", "ok", "a"), replyPart: 9 }]).slice(1),
  ["#2 me 08:58 [re: #1 ke mmktik brapa]: murah", "#3 me 08:59 [re: #1 mau order. masa berjanda. ke mmktik brapa]: ok"],
);
assert.equal(sameDraft({ contact: "", bubbles: [mmktik] }, { contact: "", bubbles: [{ ...mmktik, replyPart: 0 }] }), true);

assert.deepEqual(
  toAudioLines([b("a", "in", "08:56", "seriusan 😂 bukan? "), b("x", "in", "08:57", "😂"), b("c", "out", "08:58", "yah bkn lah", "a")]),
  ["cust: seriusan bukan?", "me: yah bkn lah"],
);
assert.equal(toPdfText("epig 1 – honor 😂 é"), "epig 1 - honor [U+1F602] é");

const chat = [b("a", "in", "08:00", "satu"), b("b", "out", "08:01", "dua"), b("c", "out", "08:02", "tiga", "b"), b("d", "in", "08:03", "")];
const dihapus = softDelete(chat, new Set(["b", "d"]), 1);
assert.deepEqual(toScriptLines(dihapus), ["#1 cust 08:00: satu", "#2 me 08:02: tiga"]);
assert.deepEqual(toScriptLines(restoreBubbles(dihapus, new Set(["b"]))), toScriptLines(chat));
assert.deepEqual(purgeBubbles(dihapus, new Set(["b"])).map((x) => [x.id, x.replyTo]), [["a", ""], ["c", ""]]);

assert.equal(hasContent({ contact: " ", bubbles: [b("a", "in", "08:00", " ")] }), false);
assert.equal(hasContent({ contact: "", bubbles: dihapus }), true);
assert.equal(sameDraft({ contact: "x", bubbles: dihapus }, { contact: "x", bubbles: dihapus.map((x) => ({ ...x })) }), true);
assert.equal(sameDraft({ contact: "x", bubbles: dihapus }, { contact: "x", bubbles: chat.slice(0, 3) }), false);
assert.equal(sameDraft({ contact: "", bubbles: [], usedContacts: ["1236"] }, { contact: "", bubbles: [] }), false);

const panjang = Array.from({ length: 80 }, (_, i) => b(`p${i}`, "in", "08:00", i === 5 ? "" : `chat ke ${i}`));
const pdf = await buildScriptPdf("1700", panjang);
assert.equal(pdf.pages, 3);
assert.deepEqual([...pdf.pageStarts.values()], [2, 3]);
// Teks pertama di page 2 harus bubble yang ditandai (nomor script melewati bubble kosong)
const [awalPage2] = pdf.pageStarts.keys();
assert.ok(pdf.doc.internal.pages[2].join("").includes(`chat ke ${awalPage2.slice(1)})`));
assert.equal((await buildScriptPdf("", [b("a", "in", "08:00", "")])).pages, 1);
// Sisa nomor: kalau semua baris sama tinggi, tepat sebanyak itu yang masih muat di page terakhir
const pendek = (n) => Array.from({ length: n }, (_, i) => b(`s${i}`, "in", "08:00", "ok"));
const { left } = await buildScriptPdf("x", pendek(10));
assert.deepEqual([(await buildScriptPdf("x", pendek(10 + left))).pages, (await buildScriptPdf("x", pendek(11 + left))).pages], [1, 2]);
assert.equal((await buildScriptPdf("x", pendek(10 + left))).left, 0);
// Preview: isi semua page = semua baris PDF, terbagi di page yang sama
assert.deepEqual(pdf.sheets.flat(), ["kontak: 1700", ...toScriptLines(panjang)]);
assert.ok(pdf.sheets[1][0].startsWith(`#${Number(awalPage2.slice(1))} `));
const audio = await buildAudioPdf("17/00", chat);
assert.deepEqual([audio.fileName, audio.sheets.flat()], ["17-00-audio.pdf", toAudioLines(chat)]);

console.log("ok");
