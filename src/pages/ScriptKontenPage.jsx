import { Fragment, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Check, FileText, Mic, Plus, RotateCcw, Save, Trash2, Undo2 } from "lucide-react";
import CircuitBg from "../components/ui/CircuitBg";
import CornerGlow from "../components/ui/CornerGlow";
import ConfirmModal from "../components/ui/ConfirmModal";
import { useDataPageColors } from "../constants/dataPage.constants";
import PdfPreview from "../components/ScriptKonten/PdfPreview";
import { buildAudioPdf, buildScriptPdf, createBubble, purgeBubbles, restoreBubbles, softDelete, splitParts } from "../components/ScriptKonten/scriptKonten.utils";
import useScriptDraft from "../components/ScriptKonten/useScriptDraft";

const SCRIPT_PATH = "/admin/script";
const HISTORY_PATH = `${SCRIPT_PATH}/history`;

const ScriptKontenPage = ({ accountId }) => {
  const C = useDataPageColors();
  const navigate = useNavigate();
  const showHistory = useLocation().pathname.replace(/\/$/, "") === HISTORY_PATH;
  const { draft, setDraft, save, loading, saving, conflict, resolveConflict, syncError, localError } = useScriptDraft(accountId);
  const [confirmNew, setConfirmNew] = useState(false);
  const [purgeIds, setPurgeIds] = useState(null); // Set id yang menunggu konfirmasi hapus permanen
  const [error, setError] = useState("");
  const [pageInfo, setPageInfo] = useState(null);
  const [preview, setPreview] = useState(null); // { pdf, color }: PDF yang sedang dilihat sebelum didownload
  const [viewPage, setViewPage] = useState(1); // page yang sedang terlihat saat scroll
  const focusId = useRef(null);
  const { contact } = draft;
  const bubbles = draft.bubbles.filter((b) => !b.deletedAt);
  const visibleIds = new Set(bubbles.map((b) => b.id));
  const deleted = draft.bubbles.filter((b) => b.deletedAt).sort((a, b) => b.deletedAt - a.deletedAt);
  const canExport = Boolean(contact.trim()) && bubbles.some((b) => b.text.trim());

  useEffect(() => {
    let active = true;
    buildScriptPdf(draft.contact.trim(), draft.bubbles)
      .then((info) => active && setPageInfo(info))
      .catch(() => active && setPageInfo(null)); // indikator saja; kegagalan export punya pesan sendiri
    return () => { active = false; };
  }, [draft]);

  // Page yang terlihat = garis page terakhir di atas tengah layar; mentok bawah = page terakhir
  useEffect(() => {
    const updateViewPage = () => {
      const marks = [...document.querySelectorAll(".script-konten-page")];
      const main = document.querySelector("main");
      const atBottom = main.scrollTop > 0 && main.scrollTop + main.clientHeight >= main.scrollHeight - 4;
      const passed = marks.filter((el) => el.getBoundingClientRect().top < window.innerHeight / 2).length;
      setViewPage(atBottom ? marks.length : Math.max(1, passed));
    };
    updateViewPage();
    window.addEventListener("scroll", updateViewPage, true); // capture: yang bergulir <main>, bukan window
    return () => window.removeEventListener("scroll", updateViewPage, true);
  }, [pageInfo, showHistory]);

  const setBubbles = (update) => setDraft((d) => ({ ...d, bubbles: update(d.bubbles) }));
  const changeBubble = (id, patch) =>
    setBubbles((list) => list.map((b) => (b.id === id ? { ...b, ...patch } : b)));
  const addAfter = (bubble) => {
    const next = createBubble(bubble);
    focusId.current = next.id;
    setBubbles((list) => list.flatMap((b) => (b.id === bubble.id ? [b, next] : [b])));
  };
  const removeBubble = (id) => setBubbles((list) => softDelete(list, new Set([id]), Date.now()));
  const restore = (items) => setBubbles((list) => restoreBubbles(list, new Set(items.map((b) => b.id))));
  // Undo mengembalikan hapusan terakhir; "Script baru" menghapus banyak bubble sekaligus dengan waktu yang sama.
  const undoDelete = () => restore(deleted.filter((b) => b.deletedAt === deleted[0].deletedAt));

  const handleExport = async (buildPdf, color) => {
    setError("");
    try {
      setPreview({ pdf: await buildPdf(contact.trim(), bubbles), color });
    } catch (err) {
      setError(`Gagal export PDF: ${err.message}`);
    }
  };

  const fieldStyle = {
    background: C.bg,
    border: `1px solid ${C.border}`,
    color: C.text,
    height: "40px",
    width: "100%",
    padding: "0 0.7rem",
    fontFamily: "'Courier New', monospace",
    fontSize: "0.78rem",
    fontWeight: 700,
    minWidth: 0,
  };
  const buttonStyle = (color, disabled = false) => ({
    ...fieldStyle,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "0.4rem",
    padding: 0,
    border: `1px solid ${color}`,
    color,
    opacity: disabled ? 0.4 : 1,
    cursor: disabled ? "not-allowed" : "pointer",
  });

  const [saveLabel, saveColor] = conflict ? ["BENTROK", C.magenta]
    : loading ? ["MEMUAT...", C.muted]
    : saving ? ["MENYIMPAN...", C.muted]
    : syncError ? [draft.dirty ? "GAGAL SIMPAN" : "GAGAL MEMUAT", C.magenta]
    : draft.dirty ? ["BELUM TERSIMPAN", C.yellow]
    : ["TERSIMPAN", C.green];
  const alertText = localError
    ? "Draft tidak bisa disimpan di browser ini. Pastikan statusnya TERSIMPAN sebelum menutup halaman."
    : error || syncError;

  const tabs = [
    { path: SCRIPT_PATH, label: "SCRIPT", color: C.yellow, active: !showHistory },
    { path: HISTORY_PATH, label: "RIWAYAT", count: deleted.length, color: C.cyan, active: showHistory },
  ];

  return (
    <div>
      {/* Tab sama gayanya dengan halaman Analytics */}
      <div style={{ position: "sticky", top: "58px", zIndex: 20, display: "flex", gap: "0.5rem", alignItems: "center", height: "70px", padding: "0 clamp(1rem, 4vw, 2.5rem)", background: C.bg, borderBottom: `1px solid ${C.border}` }}>
        <div className="jc-join" style={{ "--jc-join-border": C.border, flexShrink: 0 }}>
          {tabs.map((t) => (
            <button
              key={t.path}
              type="button"
              aria-pressed={t.active}
              onClick={() => !t.active && navigate(t.path)}
              style={{ background: t.active ? t.color : "transparent", border: `1px solid ${t.active ? t.color : C.border}`, color: t.active ? "#000" : C.muted, padding: "6px 18px", fontSize: "0.68rem", fontWeight: 900, letterSpacing: "2px", cursor: "pointer", fontFamily: "'Courier New', monospace" }}
            >
              <span>{t.label}</span>{t.count > 0 && <span> ({t.count})</span>}
            </button>
          ))}
        </div>
        <div style={{ marginLeft: "auto", textAlign: "right", fontFamily: "'Courier New', monospace", fontSize: "0.75rem", fontWeight: 900, whiteSpace: "nowrap" }}>
          {!showHistory && pageInfo && (
            <div title="Page yang sedang dilihat / jumlah page di PDF" style={{ color: C.cyan }}>
              {`PAGE ${Math.min(viewPage, pageInfo.pages)}/${pageInfo.pages}`}
            </div>
          )}
          <div role="status" className="script-konten-status" style={{ color: saveColor, fontSize: "0.6rem" }}>{saveLabel}</div>
        </div>
      </div>
      {conflict && (
        <div role="alert" style={{ position: "sticky", top: "128px", zIndex: 19, display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.5rem", padding: "0.75rem clamp(1rem, 4vw, 2.5rem)", background: C.bg, borderBottom: `1px solid ${C.magenta}`, color: C.text, fontFamily: "'Courier New', monospace", fontSize: "0.75rem", fontWeight: 700 }}>
          <span style={{ flex: "1 1 260px" }}>Script ini sudah diubah di perangkat lain. Pilih mau lanjut pakai yang mana; yang tidak dipilih akan hilang.</span>
          <button type="button" onClick={() => resolveConflict(true)} style={{ ...buttonStyle(C.cyan), flex: "1 1 180px", maxWidth: "240px" }}>PAKAI YANG TERBARU</button>
          <button type="button" onClick={() => resolveConflict(false)} style={{ ...buttonStyle(C.magenta), flex: "1 1 180px", maxWidth: "240px" }}>PAKAI YANG DI SINI</button>
        </div>
      )}
      <div inert={loading || Boolean(conflict)} style={{ padding: "clamp(1rem, 4vw, 2.5rem)", background: C.bg, minHeight: "100vh", position: "relative", overflow: "hidden" }}>
        <CircuitBg />
        <CornerGlow />
        <div style={{ position: "relative", zIndex: 1 }}>
          <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginBottom: "1.75rem", flexWrap: "wrap", gap: "1rem" }}>
            <div>
              <div style={{ fontSize: "0.6rem", fontWeight: 700, letterSpacing: "4px", color: C.muted, fontFamily: "'Courier New', monospace", marginBottom: "4px" }}>
                OWNER ONLY
              </div>
              <h1 style={{ fontSize: "clamp(2rem, 8vw, 4rem)", fontWeight: 900, color: C.yellow, margin: 0, letterSpacing: "-2px", textTransform: "uppercase", fontFamily: "'Courier New', monospace", lineHeight: 0.9, textShadow: `0 0 40px ${C.yellow}60` }}>
                Script Konten
              </h1>
              <div style={{ width: "40px", height: "2px", background: C.yellow, marginTop: "10px", boxShadow: `0 0 10px ${C.yellow}` }} />
            </div>
            {!showHistory && <div className="jc-join script-konten-actions" style={{ "--jc-join-border": C.border }}>
              <input
                aria-label="Nama kontak"
                placeholder="Nama kontak, mis. 1700"
                value={contact}
                onChange={(e) => setDraft((d) => ({ ...d, contact: e.target.value }))}
                style={fieldStyle}
              />
              <button type="button" onClick={() => setConfirmNew(true)} style={buttonStyle(C.muted)}>
                SCRIPT BARU
              </button>
              <button type="button" onClick={undoDelete} disabled={!deleted.length} style={buttonStyle(C.cyan, !deleted.length)}>
                <Undo2 size={14} /> UNDO HAPUS
              </button>
              <button type="button" title="Script lengkap untuk dikasih ke AI" onClick={() => handleExport(buildScriptPdf, C.yellow)} disabled={!canExport} style={buttonStyle(C.yellow, !canExport)}>
                <FileText size={14} /> SCRIPT
              </button>
              <button type="button" title="Tanpa jam dan reply, untuk rekam suara" onClick={() => handleExport(buildAudioPdf, C.green)} disabled={!canExport} style={buttonStyle(C.green, !canExport)}>
                <Mic size={14} /> AUDIO
              </button>
            </div>}
          </div>

          {!showHistory && <p style={{ color: C.muted, fontFamily: "'Courier New', monospace", fontSize: "0.75rem", lineHeight: 1.6, marginBottom: "1rem" }}>
            Titik di akhir kalimat = bubble baru. Enter untuk baris berikutnya. Gambar atau stiker ditulis di antara bintang, misalnya *bukti tf*.
          </p>}

          {alertText && (
            <div role="alert" style={{ border: `1px solid ${C.magenta}`, padding: "0.75rem 1.25rem", color: C.magenta, fontWeight: 900, fontSize: "0.85rem", marginBottom: "1.25rem", fontFamily: "'Courier New', monospace" }}>
              ⚠ {alertText}
            </div>
          )}

          {showHistory && (
            <section aria-label="Riwayat hapus" style={{ border: `1px solid ${C.cyan}`, padding: "0.75rem", background: C.bg, color: C.text, fontFamily: "'Courier New', monospace", fontSize: "0.78rem" }}>
              <div className="script-konten-history" style={{ marginBottom: deleted.length ? "0.75rem" : 0 }}>
                <strong style={{ color: C.cyan }}>{deleted.length ? "RIWAYAT HAPUS" : "Belum ada chat yang dihapus."}</strong>
                {deleted.length > 0 && (
                  <div className="jc-join" style={{ "--jc-join-border": C.border }}>
                    <button type="button" onClick={() => restore(deleted)} style={buttonStyle(C.cyan)}>
                      <RotateCcw size={14} /> RESTORE ALL
                    </button>
                    <button type="button" onClick={() => setPurgeIds(new Set(deleted.map((b) => b.id)))} style={buttonStyle(C.magenta)}>
                      <Trash2 size={14} /> HAPUS ALL
                    </button>
                  </div>
                )}
              </div>
              <div style={{ display: "grid", gap: "0.5rem" }}>
                {deleted.map((b) => (
                  <div key={b.id} className="script-konten-history" style={{ borderTop: `1px solid ${C.border}`, paddingTop: "0.5rem" }}>
                    <div data-i18n-skip style={{ minWidth: 0, overflowWrap: "anywhere" }}>
                      <div style={{ color: C.muted, fontSize: "0.68rem", marginBottom: "2px" }}>
                        {b.side} {b.time} · dihapus {new Date(b.deletedAt).toLocaleString("id-ID", { dateStyle: "short", timeStyle: "short" })}
                      </div>
                      {b.text}
                    </div>
                    <div className="jc-join" style={{ "--jc-join-border": C.border }}>
                      <button type="button" aria-label={`Restore ${b.text}`} onClick={() => restore([b])} style={buttonStyle(C.cyan)}>
                        <RotateCcw size={14} /> RESTORE
                      </button>
                      <button type="button" aria-label={`Hapus permanen ${b.text}`} onClick={() => setPurgeIds(new Set([b.id]))} style={buttonStyle(C.magenta)}>
                        <Trash2 size={14} /> HAPUS
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {!showHistory && <div style={{ display: "grid", gap: "0.5rem" }}>
            {bubbles.map((bubble, index) => {
              const isOut = bubble.side === "out";
              const nomor = index + 1;
              const target = bubbles.find((b) => b.id === bubble.replyTo);
              // Bagian yang dipilih sudah tidak ada (teksnya diedit): balik ke bubble pertama
              const replyValue = target ? `${target.id}|${splitParts(target.text)[bubble.replyPart] ? bubble.replyPart : 0}` : "";
              const startsPage = index === 0 ? 1 : pageInfo?.pageStarts.get(bubble.id);
              return (
                <Fragment key={bubble.id}>
                  {pageInfo && startsPage && (
                    <div className="script-konten-page" style={{ display: "flex", alignItems: "center", gap: "0.75rem", color: C.cyan, fontFamily: "'Courier New', monospace", fontSize: "0.75rem", fontWeight: 900 }}>
                      <span style={{ flex: 1, borderTop: `1px dashed ${C.cyan}` }} />
                      {`PAGE ${startsPage}/${pageInfo.pages}`}
                      <span style={{ flex: 1, borderTop: `1px dashed ${C.cyan}` }} />
                    </div>
                  )}
                  <div
                    className="script-konten-row"
                    style={{
                      background: C.bg,
                      borderStyle: "solid",
                      borderWidth: "1px 4px 1px 1px",
                      borderColor: `${C.border} ${isOut ? C.cyan : C.green} ${C.border} ${C.border}`,
                    }}
                  >
                    <span style={{ color: C.muted, fontFamily: "'Courier New', monospace", fontSize: "0.75rem" }}>#{nomor}</span>
                    <select
                      aria-label={`Pengirim bubble ${nomor}`}
                      value={bubble.side}
                      onChange={(e) => changeBubble(bubble.id, { side: e.target.value })}
                      style={fieldStyle}
                    >
                      <option value="in">in (cust)</option>
                      <option value="out">out (gue)</option>
                    </select>
                    <input
                      type="time"
                      aria-label={`Jam bubble ${nomor}`}
                      value={bubble.time}
                      // Nilai kosong (jam dihapus) diabaikan supaya setiap bubble selalu punya jam
                      onChange={(e) => e.target.value && changeBubble(bubble.id, { time: e.target.value })}
                      style={fieldStyle}
                    />
                    <select
                      className="script-konten-reply"
                      data-i18n-skip
                      aria-label={`Reply bubble ${nomor}`}
                      value={replyValue}
                      onChange={(e) => {
                        const [replyTo, part] = e.target.value.split("|");
                        changeBubble(bubble.id, { replyTo, replyPart: Number(part || 0) });
                      }}
                      style={{ ...fieldStyle, color: visibleIds.has(bubble.replyTo) ? C.cyan : C.muted }}
                    >
                      <option value="">re: -</option>
                      {/* Chat yang pecah jadi beberapa bubble (titik) muncul satu pilihan per bubble */}
                      {bubbles.slice(0, index).flatMap((b, i) => {
                        const parts = splitParts(b.text);
                        if (!parts.length && b.id === bubble.replyTo) parts.push("");
                        return parts.map((part, k) => <option key={`${b.id}|${k}`} value={`${b.id}|${k}`}>{`re: #${i + 1} ${part}`}</option>);
                      })}
                    </select>
                    <input
                      className="script-konten-text"
                      aria-label={`Isi bubble ${nomor}`}
                      placeholder="Isi chat"
                      value={bubble.text}
                      ref={(el) => {
                        if (el && focusId.current === bubble.id) {
                          focusId.current = null;
                          el.focus();
                        }
                      }}
                      onChange={(e) => changeBubble(bubble.id, { text: e.target.value })}
                      onKeyDown={(e) => {
                        if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
                        e.preventDefault();
                        addAfter(bubble);
                      }}
                      style={fieldStyle}
                    />
                    <div className="jc-join" style={{ "--jc-join-border": C.border }}>
                      <button type="button" aria-label={`Tambah bubble setelah ${nomor}`} onClick={() => addAfter(bubble)} style={buttonStyle(C.cyan)}>
                        <Plus size={14} />
                      </button>
                      <button
                        type="button"
                        aria-label={`Hapus bubble ${nomor}`}
                        onClick={() => removeBubble(bubble.id)}
                        disabled={bubbles.length === 1}
                        style={buttonStyle(C.magenta, bubbles.length === 1)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                    {nomor === bubbles.length && (
                      <button type="button" className="script-konten-save" aria-label="Simpan script" title="Simpan script" onClick={save} disabled={saving || !draft.dirty} style={buttonStyle(draft.dirty ? C.yellow : C.green, saving)}>
                        {draft.dirty ? <Save size={14} /> : <Check size={14} />} SIMPAN
                      </button>
                    )}
                  </div>
                </Fragment>
              );
            })}
            {pageInfo && (
              <div className="script-konten-left" style={{ textAlign: "center", color: pageInfo.left <= 3 ? C.yellow : C.muted, fontFamily: "'Courier New', monospace", fontSize: "0.75rem", fontWeight: 900 }}>
                {pageInfo.left > 0 ? `SISA ±${pageInfo.left} NOMOR SEBELUM PAGE ${pageInfo.pages + 1}` : `NOMOR BERIKUTNYA MASUK PAGE ${pageInfo.pages + 1}`}
              </div>
            )}
          </div>}
        </div>

        <ConfirmModal
          open={confirmNew}
          title="SCRIPT BARU"
          message="Semua chat di script ini dipindah ke riwayat hapus, dan nama kontak dikosongkan."
          confirmText="YA"
          onCancel={() => setConfirmNew(false)}
          onConfirm={() => {
            setDraft((d) => ({
              contact: "",
              bubbles: [...softDelete(d.bubbles, visibleIds, Date.now()), createBubble()],
            }));
            setConfirmNew(false);
          }}
        />
        <ConfirmModal
          open={Boolean(purgeIds)}
          title="HAPUS PERMANEN"
          message="Chat yang dihapus permanen tidak bisa dikembalikan lagi."
          confirmText="HAPUS"
          onCancel={() => setPurgeIds(null)}
          onConfirm={() => {
            setBubbles((list) => purgeBubbles(list, purgeIds));
            setPurgeIds(null);
          }}
        />
      </div>
      {preview && <PdfPreview {...preview} C={C} onClose={() => setPreview(null)} />}
    </div>
  );
};

export default ScriptKontenPage;
