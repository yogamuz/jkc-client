// Cek cepat format export: node src/components/ScriptKonten/scriptKonten.check.js
import assert from "node:assert/strict";
import { purgeBubbles, restoreBubbles, softDelete, toPdfText, toScriptLines } from "./scriptKonten.utils.js";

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
assert.equal(toPdfText("epig 1 – honor 😂 é"), "epig 1 - honor [U+1F602] é");

const chat = [b("a", "in", "08:00", "satu"), b("b", "out", "08:01", "dua"), b("c", "out", "08:02", "tiga", "b"), b("d", "in", "08:03", "")];
const dihapus = softDelete(chat, new Set(["b", "d"]), 1);
assert.deepEqual(toScriptLines(dihapus), ["#1 in 08:00: satu", "#2 out 08:02: tiga"]);
assert.deepEqual(toScriptLines(restoreBubbles(dihapus, new Set(["b"]))), toScriptLines(chat));
assert.deepEqual(purgeBubbles(dihapus, new Set(["b"])).map((x) => [x.id, x.replyTo]), [["a", ""], ["c", ""]]);
console.log("ok");
