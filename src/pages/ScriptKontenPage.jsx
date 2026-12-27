import { Fragment, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Check, FilePlus, FileText, Mic, Plus, RotateCcw, Save, Trash2, Undo2 } from "lucide-react";
import CircuitBg from "../components/ui/CircuitBg";
import CornerGlow from "../components/ui/CornerGlow";
import ConfirmModal from "../components/ui/ConfirmModal";
import { useDataPageColors } from "../constants/dataPage.constants";
import { useLanguage } from "../i18n/language";
import SlidingIndicator from "../components/ui/SlidingIndicator";
import TablePagination from "../components/ui/TablePagination";
import ThemeToggle from "../components/ui/sidebar/ThemeToggle";
import Toast from "../components/ui/Toast";
import PdfPreview from "../components/ScriptKonten/PdfPreview";
import { buildAudioPdf, buildScriptPdf, createBubble, isMono, purgeBubbles, restoreBubbles, softDelete, splitParts, speaker } from "../components/ScriptKonten/scriptKonten.utils";
import useScriptDraft from "../components/ScriptKonten/useScriptDraft";
import useTablePageSize from "../hooks/useTablePageSize";

const SCRIPT_PATH = "/admin/script";
const HISTORY_PATH = `${SCRIPT_PATH}/history`;

// Warna kertas di layar saja (file PDF tetap putih); warnanya ada di index.css, pilihannya disimpan di browser
const PAPER_KEY = "joki_script_paper";
const readPaper = () => {
  try {
    return localStorage.getItem(PAPER_KEY) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
};

const ScriptKontenPage = ({ accountId }) => {
  const C = useDataPageColors();
  const navigate = useNavigate();
  const lang = useLanguage();
  const showHistory = useLocation().pathname.replace(/\/$/, "") === HISTORY_PATH;
  const { draft, setDraft, save, loading, saving, conflict, resolveConflict, syncError, localError } = useScriptDraft(accountId);
  const [confirmNew, setConfirmNew] = useState(false);
  const [purgeIds, setPurgeIds] = useState(null); // Set id yang menunggu konfirmasi hapus permanen
  const [error, setError] = useState("");
  const [pageInfo, setPageInfo] = useState(null);
  const [preview, setPreview] = useState(null); // { pdf, color }: PDF yang sedang dilihat sebelum didownload
  const [viewPage, setViewPage] = useState(1); // page yang sedang terlihat saat scroll
  const [notif, setNotif] = useState(null); // { text, error, contact }: pesan singkat di kanan atas; contact = hilang begitu nama kontak diisi
  const [paper, setPaper] = useState(readPaper);
  const [historyFilter, setHistoryFilter] = useState("all"); // "all" | "contacts" | "chats"
  const [contactPage, setContactPage] = useState(1);
  const [chatPage, setChatPage] = useState(1);
  const [pageSize, setPageSize] = useTablePageSize("jokicalm_script_history_page_size", 10);
  const [contactEdited, setContactEdited] = useState(false); // info "sudah pernah digunakan" hanya untuk nama yang baru diketik, bukan script yang PDF-nya sendiri baru didownload
  const focusId = useRef(null);
  const contactInput = useRef(null);
  const { contact, usedContacts = [] } = draft;
  const bubbles = draft.bubbles.filter((b) => !b.deletedAt);
  const chats = bubbles.filter((b) => !isMono(b));
  const visibleIds = new Set(bubbles.map((b) => b.id));
  const deleted = draft.bubbles.filter((b) => b.deletedAt).sort((a, b) => b.deletedAt - a.deletedAt);
  const canExport = bubbles.some((b) => b.text.trim());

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

  const canSave = !loading && !saving && !conflict && draft.dirty;
  const handleSave = async () => {
    if (!canSave) return;
    const saved = await save();
    if (saved) setNotif({ text: "Script tersimpan" });
    else if (saved === false) setNotif({ text: "Script gagal disimpan", error: true });
  };

  // Ctrl+S (Cmd+S di Mac) = simpan; dialog simpan bawaan browser selalu dicegah di halaman ini
  useEffect(() => {
    const onKeyDown = (e) => {
      if (!(e.ctrlKey || e.metaKey) || e.shiftKey || e.altKey || e.key.toLowerCase() !== "s") return;
      e.preventDefault();
      if (!e.repeat) handleSave();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const togglePaper = () => {
    const next = paper === "dark" ? "light" : "dark";
    setPaper(next);
    try {
      localStorage.setItem(PAPER_KEY, next);
    } catch {
      // Penyimpanan diblokir: pilihan berlaku sampai halaman ditutup.
    }
  };

  const setBubbles = (update) => setDraft((d) => ({ ...d, bubbles: update(d.bubbles) }));
  const changeBubble = (id, patch) =>
    setBubbles((list) => list.map((b) => (b.id === id ? { ...b, ...patch } : b)));
  const addAfter = (bubble) => {
    const next = createBubble(bubble);
    focusId.current = next.id;
    setBubbles((list) => list.flatMap((b) => (b.id === bubble.id ? [b, next] : [b])));
  };
  // Panah kiri/kanan pindah kolom (lanjut ke bubble sebelah), atas/bawah di isi chat pindah bubble.
  // Atas/bawah di pengirim, jam, dan reply dibiarkan supaya tetap mengganti nilainya.
  const handleArrowKeys = (e) => {
    const step = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key];
    const el = e.target;
    if (!step || e.ctrlKey || e.altKey || e.shiftKey || e.metaKey || e.nativeEvent.isComposing) return;
    const isText = el.matches(".script-konten-text");
    const vertical = e.key === "ArrowUp" || e.key === "ArrowDown";
    const list = e.currentTarget;
    if (vertical && !isText) return;
    // Di tengah tulisan, kiri/kanan tetap menggeser kursor
    if (!vertical && isText && (el.selectionStart !== el.selectionEnd || el.selectionStart !== (step < 0 ? 0 : el.value.length))) return;
    const moveFocus = () => {
      const fields = [...list.querySelectorAll(vertical ? ".script-konten-text" : ".script-konten-row :is(select, input, textarea)")];
      const next = fields[fields.indexOf(el) + step];
      if (!next) return;
      next.focus();
      if (next.matches(".script-konten-text")) next.setSelectionRange(next.value.length, next.value.length);
    };
    if (vertical && el.clientHeight > 1.5 * parseFloat(getComputedStyle(el).lineHeight)) {
      // Teks beberapa baris: kursor jalan di dalamnya dulu, pindah bubble hanya kalau sudah mentok
      const before = el.selectionStart;
      setTimeout(() => el.selectionStart === before && moveFocus());
      return;
    }
    e.preventDefault(); // juga di ujung, supaya pilihan select tidak ikut berganti
    moveFocus();
  };
  const removeBubble = (id) => setBubbles((list) => softDelete(list, new Set([id]), Date.now()));
  const restore = (items) => setBubbles((list) => restoreBubbles(list, new Set(items.map((b) => b.id))));
  // Undo mengembalikan hapusan terakhir; "Script baru" menghapus banyak bubble sekaligus dengan waktu yang sama.
  const undoDelete = () => restore(deleted.filter((b) => b.deletedAt === deleted[0].deletedAt));

  const handleExport = async (buildPdf, color) => {
    setError("");
    if (!contact.trim()) {
      setNotif({ text: "Isi nama kontak dulu", error: true, contact: true });
      contactInput.current.focus();
      return;
    }
    setNotif(null);
    try {
      setPreview({ pdf: await buildPdf(contact.trim(), bubbles), color });
    } catch (err) {
      setError(`Gagal export PDF: ${err.message}`);
    }
  };

  // PDF didownload = nama kontaknya masuk riwayat; ikut tersimpan ke database lewat tombol simpan
  const markContactUsed = () => {
    const name = contact.trim();
    setContactEdited(false);
    if (!usedContacts.includes(name)) setDraft(() => ({ usedContacts: [name, ...usedContacts] }));
  };

  const paginate = (rows, page, onPageChange, unit) => {
    const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
    const currentPage = Math.min(page, totalPages); // isi berkurang (restore/hapus): mundur ke page terakhir
    const pageRows = rows.slice((currentPage - 1) * pageSize, currentPage * pageSize);
    const footer = rows.length > 0 && (
      <TablePagination C={C} page={currentPage} totalPages={totalPages} onPageChange={onPageChange}
        pageSize={pageSize} totalRows={rows.length} rowCount={pageRows.length} unit={unit}
        onPageSizeChange={(size) => { setContactPage(1); setChatPage(1); setPageSize(size); }} />
    );
    return [pageRows, footer];
  };
  const [contactRows, contactFooter] = paginate(usedContacts, contactPage, setContactPage, "Kontak");
  const [chatRows, chatFooter] = paginate(deleted, chatPage, setChatPage, "Chat");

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

  const historyFilters = [
    { value: "all", label: "SEMUA", color: C.green },
    { value: "contacts", label: "KONTAK", color: C.yellow },
    { value: "chats", label: "CHAT", color: C.cyan },
  ];

  return (
    <div className="script-konten">
      {/* 140px: di bawah bar tab yang menempel */}
      <Toast text={notif?.text} error={notif?.error} onClose={() => setNotif(null)} top="140px" />
      {/* Tab sama gayanya dengan halaman Analytics */}
      <div style={{ position: "sticky", top: "58px", zIndex: 20, display: "flex", gap: "0.5rem", alignItems: "center", height: "70px", padding: "0 clamp(1rem, 4vw, 2.5rem)", background: C.bg, borderBottom: `1px solid ${C.border}` }}>
        <div className="jc-join" style={{ "--jc-join-border": C.border, flexShrink: 0 }}>
          <SlidingIndicator color={tabs.find((t) => t.active).color} />
          {tabs.map((t) => (
            <button
              key={t.path}
              type="button"
              aria-pressed={t.active}
              onClick={() => !t.active && navigate(t.path)}
              style={{ background: "transparent", border: `1px solid ${t.active ? t.color : C.border}`, color: t.active ? "#000" : C.muted, padding: "6px 18px", fontSize: "0.68rem", fontWeight: 900, letterSpacing: "2px", cursor: "pointer", fontFamily: "'Courier New', monospace" }}
            >
              <span>{t.label}</span>{t.count > 0 && <span> ({t.count})</span>}
            </button>
          ))}
        </div>
        <div style={{ marginLeft: "auto", minWidth: 0, textAlign: "right", fontFamily: "'Courier New', monospace", fontSize: "0.75rem", fontWeight: 900 }}>
          {!showHistory && pageInfo && (
            <div title="Page yang sedang dilihat / jumlah page di PDF" style={{ color: C.cyan }}>
              {`PAGE ${Math.min(viewPage, pageInfo.pages)}/${pageInfo.pages}`}
            </div>
          )}
          <div role="status" className="script-konten-status" style={{ color: saveColor, fontSize: "0.6rem" }}>{saveLabel}</div>
        </div>
        {!showHistory && (
          <button type="button" aria-label="Simpan script" title="Simpan script (Ctrl+S)" onClick={handleSave} disabled={!canSave} style={{ ...buttonStyle(draft.dirty ? C.yellow : C.green, saving), flexShrink: 0, width: "40px", height: "34px" }}>
            {draft.dirty ? <Save size={14} /> : <Check size={14} />}
          </button>
        )}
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
                ref={contactInput}
                aria-label="Nama kontak"
                placeholder="Nama kontak, mis. 1700"
                value={contact}
                onChange={(e) => {
                  setDraft((d) => ({ ...d, contact: e.target.value }));
                  setContactEdited(true);
                  if (notif?.contact) setNotif(null);
                }}
                style={fieldStyle}
              />
              <button type="button" aria-label="SCRIPT BARU" title="SCRIPT BARU" onClick={() => setConfirmNew(true)} style={buttonStyle(C.muted)}>
                <FilePlus size={14} />
              </button>
              <button type="button" aria-label="UNDO HAPUS" title="UNDO HAPUS" onClick={undoDelete} disabled={!deleted.length} style={buttonStyle(C.cyan, !deleted.length)}>
                <Undo2 size={14} />
              </button>
              <button type="button" aria-label="SCRIPT" title="Script lengkap untuk dikasih ke AI" onClick={() => handleExport(buildScriptPdf, C.yellow)} disabled={!canExport} style={buttonStyle(C.yellow, !canExport)}>
                <FileText size={14} />
              </button>
              <button type="button" aria-label="AUDIO" title="Tanpa jam dan reply, untuk rekam suara" onClick={() => handleExport(buildAudioPdf, C.green)} disabled={!canExport} style={buttonStyle(C.green, !canExport)}>
                <Mic size={14} />
              </button>
            </div>}
          </div>

          {!showHistory && contactEdited && usedContacts.includes(contact.trim()) && (
            <p role="status" style={{ color: C.yellow, fontFamily: "'Courier New', monospace", fontSize: "0.7rem", fontWeight: 700, textAlign: "right", margin: "-1.25rem 0 1rem" }}>
              Nama kontak ini sudah pernah digunakan.
            </p>
          )}

          {!showHistory && <p style={{ color: C.muted, fontFamily: "'Courier New', monospace", fontSize: "0.75rem", lineHeight: 1.6, marginBottom: "1rem" }}>
            Titik di akhir kalimat = bubble baru. Enter untuk baris berikutnya. Gambar atau stiker ditulis di antara bintang, misalnya *bukti tf*.
            <br />
            Panah kiri/kanan = pindah kolom. Panah atas/bawah = ganti pilihan atau jam; di isi chat = pindah baris.
            <br />
            Ganti pengirim ke monolog untuk narasi di luar chat: tanpa nomor dan jam, tidak jadi bubble di video.
          </p>}

          {alertText && (
            <div role="alert" style={{ border: `1px solid ${C.magenta}`, padding: "0.75rem 1.25rem", color: C.magenta, fontWeight: 900, fontSize: "0.85rem", marginBottom: "1.25rem", fontFamily: "'Courier New', monospace" }}>
              ⚠ {alertText}
            </div>
          )}

          {showHistory && (
            <div role="group" aria-label="Filter riwayat" className="jc-join" style={{ "--jc-join-border": C.border, marginBottom: "1rem" }}>
              <SlidingIndicator color={historyFilters.find((f) => f.value === historyFilter).color} />
              {historyFilters.map((f) => (
                <button
                  key={f.value}
                  type="button"
                  aria-pressed={f.value === historyFilter}
                  onClick={() => setHistoryFilter(f.value)}
                  style={{ background: "transparent", color: f.value === historyFilter ? "#000" : C.muted, padding: "6px 18px", fontSize: "0.68rem", fontWeight: 900, letterSpacing: "2px", cursor: "pointer", fontFamily: "'Courier New', monospace" }}
                >
                  {f.label}
                </button>
              ))}
            </div>
          )}

          {showHistory && historyFilter !== "chats" && (
            <section aria-label="Riwayat kontak" style={{ border: `1px solid ${C.yellow}`, padding: "0.75rem", marginBottom: "1rem", background: C.bg, color: C.text, fontFamily: "'Courier New', monospace", fontSize: "0.78rem" }}>
              <strong style={{ color: C.yellow }}>{usedContacts.length ? "RIWAYAT KONTAK" : "Belum ada kontak yang digunakan."}</strong>
              {usedContacts.length > 0 && (
                <div data-i18n-skip style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", margin: "0.75rem 0" }}>
                  {contactRows.map((name) => (
                    <span key={name} style={{ border: `1px solid ${C.border}`, padding: "4px 10px", overflowWrap: "anywhere" }}>{name}</span>
                  ))}
                </div>
              )}
              {contactFooter}
            </section>
          )}

          {showHistory && historyFilter !== "contacts" && (
            <section aria-label="Riwayat hapus" style={{ border: `1px solid ${C.cyan}`, padding: "0.75rem", background: C.bg, color: C.text, fontFamily: "'Courier New', monospace", fontSize: "0.78rem" }}>
              <div className="script-konten-history" style={{ marginBottom: deleted.length ? "0.75rem" : 0 }}>
                <strong style={{ color: C.cyan }}>{deleted.length ? "RIWAYAT HAPUS" : "Belum ada chat yang dihapus."}</strong>
                {deleted.length > 0 && (
                  <div className="jc-join" style={{ "--jc-join-border": C.border }}>
                    <button type="button" aria-label="RESTORE ALL" title="RESTORE ALL" onClick={() => restore(deleted)} style={buttonStyle(C.cyan)}>
                      <RotateCcw size={14} />
                    </button>
                    <button type="button" aria-label="HAPUS ALL" title="HAPUS ALL" onClick={() => setPurgeIds(new Set(deleted.map((b) => b.id)))} style={buttonStyle(C.magenta)}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                )}
              </div>
              <div style={{ display: "grid", gap: "0.5rem", marginBottom: deleted.length ? "0.75rem" : 0 }}>
                {chatRows.map((b) => (
                  <div key={b.id} className="script-konten-history" style={{ borderTop: `1px solid ${C.border}`, paddingTop: "0.5rem" }}>
                    <div data-i18n-skip style={{ minWidth: 0, overflowWrap: "anywhere" }}>
                      <div style={{ color: C.muted, fontSize: "0.68rem", marginBottom: "2px" }}>
                        {speaker(b)} {!isMono(b) && b.time} · dihapus {new Date(b.deletedAt).toLocaleString("id-ID", { dateStyle: "short", timeStyle: "short" })}
                      </div>
                      {b.text}
                    </div>
                    <div className="jc-join" style={{ "--jc-join-border": C.border }}>
                      <button type="button" aria-label={`Restore ${b.text}`} title="RESTORE" onClick={() => restore([b])} style={buttonStyle(C.cyan)}>
                        <RotateCcw size={14} />
                      </button>
                      <button type="button" aria-label={`Hapus permanen ${b.text}`} title="HAPUS PERMANEN" onClick={() => setPurgeIds(new Set([b.id]))} style={buttonStyle(C.magenta)}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              {chatFooter}
            </section>
          )}

          {/* Kertas A4 dengan margin dan huruf yang sama dengan PDF. Semua baris tetap satu tingkat (bukan
              dibungkus per page) supaya kursor tidak hilang saat baris yang sedang diketik pindah page. */}
          {!showHistory && (
            <div className="script-konten-papers">
              <ThemeToggle iconOnly value={paper} onToggle={togglePaper} title={paper === "dark" ? "Ganti ke kertas terang" : "Ganti ke kertas gelap"} />
            </div>
          )}
          {!showHistory && <div className="script-konten-paper" data-paper={paper} onKeyDown={handleArrowKeys}>
            {bubbles.map((bubble, index) => {
              const mono = isMono(bubble);
              const nomor = mono ? "monolog" : chats.indexOf(bubble) + 1;
              const target = chats.find((b) => b.id === bubble.replyTo);
              // Bagian yang dipilih sudah tidak ada (teksnya diedit): balik ke bubble pertama
              const replyValue = target ? `${target.id}|${splitParts(target.text)[bubble.replyPart] ? bubble.replyPart : 0}` : "";
              const startsPage = index === 0 ? 1 : pageInfo?.pageStarts.get(bubble.id);
              return (
                <Fragment key={bubble.id}>
                  {startsPage && (
                    <>
                      <div className="script-konten-break">
                        {index > 0 && <div className="script-konten-margin" />}
                        <div className="script-konten-page" style={{ background: C.bg, color: C.cyan }}>
                          {`PAGE ${startsPage}/${pageInfo?.pages ?? 1}`}
                        </div>
                        <div className="script-konten-margin" />
                      </div>
                      <div className="script-konten-sheet" />
                    </>
                  )}
                  {index === 0 && <div data-i18n-skip style={{ marginBottom: "6pt", overflowWrap: "anywhere" }}>{`kontak: ${contact}`}</div>}
                  <div className="script-konten-row">
                    {!mono && <span style={{ color: "var(--paper-muted)" }}>#{nomor}</span>}
                    <select
                      aria-label={`Pengirim bubble ${nomor}`}
                      title="cust = customer, me = gue, monolog = di luar chat"
                      value={bubble.side}
                      onChange={(e) => changeBubble(bubble.id, { side: e.target.value })}
                      style={{ width: mono ? "7ch" : "4ch", fontWeight: 700, color: { in: "var(--paper-in)", out: "var(--paper-out)", mono: "var(--paper-muted)" }[bubble.side] }}
                    >
                      <option value="in">cust</option>
                      <option value="out">me</option>
                      <option value="mono">monolog</option>
                    </select>
                    {!mono && <input
                      type="time"
                      aria-label={`Jam bubble ${nomor}`}
                      title="Jam"
                      value={bubble.time}
                      // Nilai kosong (jam dihapus) diabaikan supaya setiap bubble selalu punya jam
                      onChange={(e) => e.target.value && changeBubble(bubble.id, { time: e.target.value })}
                    />}
                    {!mono && <select
                      className="script-konten-reply"
                      data-i18n-skip
                      aria-label={`Reply bubble ${nomor}`}
                      title={target ? `re: ${splitParts(target.text)[bubble.replyPart || 0] ?? target.text}` : "Pilih chat yang di-reply"}
                      value={replyValue}
                      onChange={(e) => {
                        const [replyTo, part] = e.target.value.split("|");
                        changeBubble(bubble.id, { replyTo, replyPart: Number(part || 0) });
                      }}
                      // Belum reply: cukup selebar "re:" supaya jadi tombol kecil
                      style={target ? { width: "18ch", color: "var(--paper-out)" } : { width: "calc(3ch + 10px)", color: "var(--paper-muted)", textOverflow: "clip" }}
                    >
                      <option value="">re: -</option>
                      {/* Chat yang pecah jadi beberapa bubble (titik) muncul satu pilihan per bubble */}
                      {chats.slice(0, nomor - 1).flatMap((b, i) => {
                        const parts = splitParts(b.text);
                        if (!parts.length && b.id === bubble.replyTo) parts.push("");
                        return parts.map((part, k) => <option key={`${b.id}|${k}`} value={`${b.id}|${k}`}>{`re: #${i + 1} ${part}`}</option>);
                      })}
                    </select>}
                    <div className="script-konten-grow" data-value={bubble.text}>
                      <textarea
                        className="script-konten-text"
                        rows={1}
                        aria-label={`Isi bubble ${nomor}`}
                        // Penerjemah halaman melewati <textarea>, jadi placeholder-nya dipilih di sini
                        placeholder={mono ? (lang === "en" ? "Monologue text" : "Isi monolog") : lang === "en" ? "Chat text" : "Isi chat"}
                        value={bubble.text}
                        ref={(el) => {
                          if (el && focusId.current === bubble.id) {
                            focusId.current = null;
                            el.focus();
                          }
                        }}
                        // Satu bubble = satu baris script, jadi baris baru dari hasil paste dijadikan spasi
                        onChange={(e) => changeBubble(bubble.id, { text: e.target.value.replace(/\s*\n\s*/g, " ") })}
                        onKeyDown={(e) => {
                          if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
                          e.preventDefault();
                          addAfter(bubble);
                        }}
                      />
                    </div>
                    <div className="jc-join script-konten-tools" style={{ "--jc-join-border": "var(--paper-line)" }}>
                      <button type="button" aria-label={`Tambah bubble setelah ${nomor}`} title="Tambah bubble" onClick={() => addAfter(bubble)} style={{ color: "var(--paper-out)" }}>
                        <Plus size={13} />
                      </button>
                      <button
                        type="button"
                        aria-label={`Hapus bubble ${nomor}`}
                        title="Hapus bubble"
                        onClick={() => removeBubble(bubble.id)}
                        disabled={bubbles.length === 1}
                        style={{ color: "var(--paper-danger)" }}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                </Fragment>
              );
            })}
            <div className="script-konten-margin" style={{ clear: "both" }} />
          </div>}
          {!showHistory && pageInfo && (
            <div className="script-konten-left" style={{ marginTop: "0.75rem", textAlign: "center", color: pageInfo.left <= 3 ? C.yellow : C.muted, fontFamily: "'Courier New', monospace", fontSize: "0.75rem", fontWeight: 900 }}>
              {pageInfo.left > 0 ? `SISA ±${pageInfo.left} NOMOR SEBELUM PAGE ${pageInfo.pages + 1}` : `NOMOR BERIKUTNYA MASUK PAGE ${pageInfo.pages + 1}`}
            </div>
          )}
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
      {preview && <PdfPreview {...preview} paper={paper} C={C} onDownload={markContactUsed} onClose={() => setPreview(null)} />}
    </div>
  );
};

export default ScriptKontenPage;
