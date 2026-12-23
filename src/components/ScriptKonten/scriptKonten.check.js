// Cek cepat format export: node src/components/ScriptKonten/scriptKonten.check.js
import assert from "node:assert/strict";
import { buildScriptPdf, createBubble, hasContent, purgeBubbles, restoreBubbles, sameDraft, softDelete, toAudioLines, toPdfText, toScriptLines } from "./scriptKonten.utils.js";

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
  ["#1 in 08:56: seriusan bukan?", "#2 out 08:58 [re: #1 seriusan bukan?]: yah bkn lah", "#3 out 08:59: ok"],
);
assert.deepEqual(
  toAudioLines([b("a", "in", "08:56", "seriusan 😂 bukan? "), b("x", "in", "08:57", "😂"), b("c", "out", "08:58", "yah bkn lah", "a")]),
  ["cust: seriusan bukan?", "me: yah bkn lah"],
);
assert.equal(toPdfText("epig 1 – honor 😂 é"), "epig 1 - honor [U+1F602] é");

const chat = [b("a", "in", "08:00", "satu"), b("b", "out", "08:01", "dua"), b("c", "out", "08:02", "tiga", "b"), b("d", "in", "08:03", "")];
const dihapus = softDelete(chat, new Set(["b", "d"]), 1);
assert.deepEqual(toScriptLines(dihapus), ["#1 in 08:00: satu", "#2 out 08:02: tiga"]);
assert.deepEqual(toScriptLines(restoreBubbles(dihapus, new Set(["b"]))), toScriptLines(chat));
assert.deepEqual(purgeBubbles(dihapus, new Set(["b"])).map((x) => [x.id, x.replyTo]), [["a", ""], ["c", ""]]);

assert.equal(hasContent({ contact: " ", bubbles: [b("a", "in", "08:00", " ")] }), false);
assert.equal(hasContent({ contact: "", bubbles: dihapus }), true);
assert.equal(sameDraft({ contact: "x", bubbles: dihapus }, { contact: "x", bubbles: dihapus.map((x) => ({ ...x })) }), true);
assert.equal(sameDraft({ contact: "x", bubbles: dihapus }, { contact: "x", bubbles: chat.slice(0, 3) }), false);

const panjang = Array.from({ length: 80 }, (_, i) => b(`p${i}`, "in", "08:00", i === 5 ? "" : `chat ke ${i}`));
const pdf = await buildScriptPdf("1700", panjang);
assert.equal(pdf.pages, 3);
assert.deepEqual([...pdf.pageStarts.values()], [2, 3]);
// Teks pertama di page 2 harus bubble yang ditandai (nomor script melewati bubble kosong)
const [awalPage2] = pdf.pageStarts.keys();
assert.ok(pdf.doc.internal.pages[2].join("").includes(`chat ke ${awalPage2.slice(1)})`));
assert.equal((await buildScriptPdf("", [b("a", "in", "08:00", "")])).pages, 1);
console.log("ok");
