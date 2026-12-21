import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Search, Pencil, Trash2, Check, X, Eye, Plus, BadgePercent } from "lucide-react";
import FilterResetButton from "../components/ui/FilterResetButton";
import CircuitBg from "../components/ui/CircuitBg";
import CornerGlow from "../components/ui/CornerGlow";
import ConfirmModal from "../components/ui/ConfirmModal";
import TablePagination from "../components/ui/TablePagination";
import DatePicker from "../components/ui/DatePicker";
import StatusBadge from "../components/ui/StatusBadge";
import { Skeleton, SkeletonRows } from "../components/ui/Skeleton";
import OrderModalShell from "../components/DataPages/OrderForm/OrderModalShell";
import FieldError from "../components/DataPages/OrderForm/FieldError";
import {
  getOrderDateTimeWib, getCurrentTime, formatRupiahInput, toRawDigits,
} from "../components/DataPages/OrderForm/orderForm.constants";
import useTablePageSize from "../hooks/useTablePageSize";
import { useTheme } from "../context/ThemeContext";
import { useDataPageColors, glow, glassCard, cell, getInputS, getLabelS } from "../constants/dataPage.constants";
import { getVips, createVip, updateVip, deleteVip, updateVipMatchPrice } from "../services/siteService";

const mono = { fontFamily: "'Courier New', monospace" };
// Harga per match diambil dari server (bisa diubah di kartu "HARGA / MATCH").
// Total match = matchTotal (manual, mis. promo) atau donate / harga per match (dibulatkan ke bawah).
// Sisa = total - matchPlayed.
const DEFAULT_MATCH_PRICE = 5000;
// Urutan & lebar kolom mengikuti tabel order di halaman Data
const columns = [
  { label: "NO", width: "44px" },
  { label: "NAMA", width: "140px" },
  { label: "TANGGAL", width: "110px" },
  { label: "JAM", width: "70px" },
  { label: "ID ML", width: "140px" },
  { label: "DONATE", width: "110px" },
  { label: "MATCH", width: "100px" },
  { label: "SISA", width: "70px" },
  { label: "NOTE", width: "170px" },
  { label: "STATUS", width: "90px" },
  { label: "AKSI", width: "70px" },
];
const STATUSES = ["PENDING", "PROCESS", "DONE"];
const STATUS_CYCLE = { PENDING: "PROCESS", PROCESS: "DONE", DONE: "PENDING" };
const NOTE_LIMIT = 24;

const fmtRp = (n) => `Rp ${(n || 0).toLocaleString("id-ID")}`;
const fmtDate = (d) => (d ? new Date(d).toLocaleDateString("id-ID", { day: "numeric", month: "long" }) : "—");
const fmtTime = (d) => (d ? new Date(d).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) : "—");
// Tanggal lokal "YYYY-MM-DD" (sama seperti filter di halaman Data)
const toLocalISODate = (d) => {
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return "";
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
};
const EMPTY_FILTERS = { dateFrom: "", dateTo: "", status: "" };
const matchesOf = (donate, price) => (price > 0 ? Math.floor((donate || 0) / price) : 0);
const isCustomTotal = (vip) => vip.matchTotal !== null && vip.matchTotal !== undefined;
const totalOf = (vip, price) => (isCustomTotal(vip) ? vip.matchTotal : matchesOf(vip.donate, price));

// Tombol ikon gaya tabel order (abu-abu, berwarna saat hover)
const IconBtn = ({ C, hover, title, onClick, disabled, children }) => (
  <button type="button" title={title} aria-label={title} onClick={onClick} disabled={disabled}
    style={{
      background: "transparent", border: "none", color: C.muted, padding: "4px",
      display: "inline-flex", alignItems: "center", cursor: disabled ? "not-allowed" : "pointer",
      opacity: disabled ? 0.4 : 1,
    }}
    onMouseEnter={(e) => { if (!disabled) e.currentTarget.style.color = hover; }}
    onMouseLeave={(e) => { e.currentTarget.style.color = C.muted; }}
    onFocus={(e) => { e.currentTarget.style.color = hover; }}
    onBlur={(e) => { e.currentTarget.style.color = C.muted; }}
  >
    {children}
  </button>
);

// ── Dropdown angka match: maksimal 10 pilihan terlihat, sisanya scroll ──
// (select bawaan browser tidak bisa dibatasi tingginya). Daftar dirender di
// document.body supaya tidak terpotong tabel/modal yang overflow-nya tersembunyi.
const VISIBLE_OPTIONS = 10;
const OPTION_H = 28;
const MatchSelect = ({ C, value, max, onChange, label, id, disabled, format = (n) => n, style }) => {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(value);
  const [pos, setPos] = useState(null);
  const btnRef = useRef(null);
  const listRef = useRef(null);
  const options = Array.from({ length: max + 1 }, (_, i) => i);

  const place = () => {
    const r = btnRef.current.getBoundingClientRect();
    const height = Math.min(options.length, VISIBLE_OPTIONS) * OPTION_H + 2;
    const below = window.innerHeight - r.bottom >= height + 8;
    setPos({ left: r.left, width: Math.max(r.width, 64), top: below ? r.bottom + 2 : r.top - height - 2, height });
  };

  const openList = () => {
    if (disabled) return;
    setActive(value);
    place();
    setOpen(true);
  };
  const choose = (n) => {
    setOpen(false);
    btnRef.current?.focus();
    if (n !== value) onChange(n);
  };

  // Gulir ke angka yang aktif saat dibuka / saat pindah pakai keyboard
  useLayoutEffect(() => {
    if (!open || !listRef.current) return;
    const list = listRef.current;
    const top = active * OPTION_H;
    if (top < list.scrollTop) list.scrollTop = top;
    else if (top + OPTION_H > list.scrollTop + list.clientHeight) list.scrollTop = top + OPTION_H - list.clientHeight;
  }, [open, active]);

  // Tutup saat klik di luar / halaman di-scroll / ukuran layar berubah
  useEffect(() => {
    if (!open) return;
    const close = (e) => {
      if (e.type === "scroll" && listRef.current?.contains(e.target)) return;
      if (e.type === "mousedown" && (listRef.current?.contains(e.target) || btnRef.current?.contains(e.target))) return;
      setOpen(false);
    };
    document.addEventListener("mousedown", close);
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    return () => {
      document.removeEventListener("mousedown", close);
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
    };
  }, [open]);

  const onKeyDown = (e) => {
    if (disabled) return;
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) { e.preventDefault(); e.stopPropagation(); openList(); }
      return;
    }
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(max, a + 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
    else if (e.key === "Home") { e.preventDefault(); setActive(0); }
    else if (e.key === "End") { e.preventDefault(); setActive(max); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); choose(active); }
    else if (e.key === "Escape" || e.key === "Tab") { if (e.key === "Escape") e.stopPropagation(); setOpen(false); }
  };

  const listId = `${id}-list`;
  return (
    <>
      <button ref={btnRef} id={id} type="button" disabled={disabled} aria-label={label} title={label}
        aria-haspopup="listbox" aria-expanded={open} aria-controls={open ? listId : undefined}
        aria-activedescendant={open ? `${listId}-${active}` : undefined}
        onClick={() => (open ? setOpen(false) : openList())} onKeyDown={onKeyDown}
        style={{
          ...mono, display: "inline-flex", alignItems: "center", justifyContent: "space-between", gap: 6,
          background: C.trackBg, color: C.text, border: `1px solid ${open ? C.cyan : C.border}`,
          padding: "2px 6px", fontSize: "0.75rem", fontWeight: 700, cursor: disabled ? "not-allowed" : "pointer",
          opacity: disabled ? 0.5 : 1, fontVariantNumeric: "tabular-nums", ...style,
        }}>
        <span>{format(value)}</span>
        <span aria-hidden="true" style={{ fontSize: "0.55rem", color: C.muted }}>▼</span>
      </button>
      {open && pos && createPortal(
        <ul ref={listRef} id={listId} role="listbox" aria-label={label}
          style={{
            position: "fixed", left: pos.left, top: pos.top, width: pos.width, maxHeight: pos.height,
            overflowY: "auto", margin: 0, padding: 0, listStyle: "none", zIndex: 400,
            background: C.modalBg || C.bg, border: `1px solid ${C.cyan}`, boxShadow: "0 8px 24px rgba(0,0,0,0.35)",
          }}>
          {options.map((n) => {
            const selected = n === value;
            return (
              <li key={n} id={`${listId}-${n}`} role="option" aria-selected={selected}
                onMouseEnter={() => setActive(n)}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => choose(n)}
                style={{
                  ...mono, height: OPTION_H, boxSizing: "border-box", display: "flex", alignItems: "center",
                  padding: "0 10px", fontSize: "0.75rem", fontWeight: selected ? 900 : 600, cursor: "pointer",
                  fontVariantNumeric: "tabular-nums",
                  color: selected ? C.cyan : C.text,
                  background: n === active ? C.cyanBg : "transparent",
                }}>
                {format(n)}
              </li>
            );
          })}
        </ul>,
        document.body,
      )}
    </>
  );
};

// ── Filter bar (bentuk sama dengan filter di halaman Data) ──
const VipFilterBar = ({ C, filters, onChange, onReset, query, onQueryChange }) => {
  const today = toLocalISODate(new Date());
  const isToday = filters.dateFrom === today && filters.dateTo === today;
  const hasFilter = filters.dateFrom || filters.dateTo || filters.status || query.trim();
  const controlSize = { width: "132px", height: "34px", boxSizing: "border-box" };
  const caption = { fontSize: "0.52rem", color: C.muted, fontWeight: 900, letterSpacing: "2px", fontFamily: "monospace", marginBottom: "3px" };
  return (
    <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", alignItems: "flex-end" }}>
      <button type="button" aria-pressed={isToday}
        onClick={() => onChange(isToday ? { dateFrom: "", dateTo: "" } : { dateFrom: today, dateTo: today })}
        style={{
          ...controlSize, background: isToday ? C.yellow : "transparent", border: `1px solid ${isToday ? C.yellow : C.border}`,
          color: isToday ? "#000" : C.muted, padding: "5px 14px", fontSize: "0.65rem", fontWeight: 900, letterSpacing: "1.5px",
          cursor: "pointer", fontFamily: "'Courier New', monospace", boxShadow: isToday ? `0 0 10px ${C.yellow}40` : "none",
        }}>
        HARI INI
      </button>
      <div>
        <div style={caption}>DARI</div>
        <DatePicker value={filters.dateFrom} onChange={(val) => onChange({ dateFrom: val })} ariaLabel="Dari tanggal" style={controlSize} />
      </div>
      <div>
        <div style={caption}>SAMPAI</div>
        <DatePicker value={filters.dateTo} onChange={(val) => onChange({ dateTo: val })} ariaLabel="Sampai tanggal" style={controlSize} />
      </div>
      <div>
        <div style={caption}>STATUS</div>
        <select aria-label="Filter status" value={filters.status} onChange={(e) => onChange({ status: e.target.value })}
          style={{
            ...controlSize, background: C.trackBg, border: `1px solid ${filters.status ? C.cyan : C.border}`,
            color: filters.status ? C.cyan : C.muted, padding: "5px 10px", fontSize: "0.75rem", fontFamily: "monospace",
            outline: "none", boxShadow: filters.status ? `0 0 6px ${C.cyan}30` : "none",
          }}>
          <option value="">SEMUA</option>
          {STATUSES.map((st) => <option key={st} value={st}>{st}</option>)}
        </select>
      </div>
      <div>
        <div style={caption}>CARI</div>
        <div style={{ position: "relative" }}>
          <Search size={13} aria-hidden="true" style={{ position: "absolute", left: 9, top: "50%", transform: "translateY(-50%)", color: query ? C.cyan : C.muted }} />
          <input type="search" aria-label="Cari nama atau ID ML" placeholder="Nama / ID ML" value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            style={{
              width: "200px", height: "34px", boxSizing: "border-box", background: C.trackBg,
              border: `1px solid ${query ? C.cyan : C.border}`, color: query ? C.cyan : C.text,
              padding: "5px 10px 5px 28px", fontSize: "0.75rem", fontFamily: "monospace", outline: "none",
            }} />
        </div>
      </div>
      {hasFilter && (
        <FilterResetButton C={C} onClick={onReset} />
      )}
    </div>
  );
};

// ── Modal tambah / edit VIP (bentuk sama seperti modal order di halaman Data) ──
const VipFormModal = ({ vip, matchPrice, loading, error, onClose, onSubmit }) => {
  const C = useDataPageColors();
  const inputS = { ...getInputS(C), width: "100%", boxSizing: "border-box" };
  const labelS = { ...getLabelS(C), display: "block", marginBottom: 6 };
  const editing = Boolean(vip);
  const now = getOrderDateTimeWib(new Date());
  const initial = vip ? getOrderDateTimeWib(vip.date || vip.createdAt) : now;
  const [form, setForm] = useState({
    name: vip?.name || "",
    mlId: vip?.mlId || "",
    donate: vip ? String(vip.donate) : "",
    date: initial.date,
    time: initial.time,
    status: vip?.status || "PENDING",
    matchPlayed: vip?.matchPlayed || 0,
    matchTotal: vip && isCustomTotal(vip) ? String(vip.matchTotal) : "", // kosong = otomatis
    note: vip?.note || "",
  });
  const [errors, setErrors] = useState({});
  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));
  const autoTotal = matchesOf(Number(form.donate || 0), matchPrice);
  const total = form.matchTotal === "" ? autoTotal : Number(form.matchTotal);

  const submit = () => {
    const next = {};
    if (!form.name.trim()) next.name = "Nama wajib diisi.";
    if (!form.mlId.trim()) next.mlId = "ID ML wajib diisi.";
    if (form.donate === "") next.donate = "Donate wajib diisi.";
    if (!form.date) next.date = "Tanggal wajib diisi.";
    setErrors(next);
    if (Object.keys(next).length) return;
    onSubmit({
      name: form.name.trim(),
      mlId: form.mlId.trim(),
      donate: Number(form.donate),
      date: `${form.date}T${form.time || getCurrentTime()}:00+07:00`,
      status: form.status,
      matchPlayed: Math.min(Number(form.matchPlayed) || 0, total),
      matchTotal: form.matchTotal === "" ? null : Number(form.matchTotal),
      note: form.note.trim(),
    });
  };

  const accent = editing ? C.cyan : C.yellow;
  return createPortal(
    <OrderModalShell
      C={C}
      title={editing ? `EDIT VIP — ${vip.name}` : "TAMBAH VIP"}
      accent={accent}
      overlayBg={editing ? "rgba(0,0,0,0.85)" : "rgba(0,0,0,0.8)"}
      zIndex={200}
      maxWidth="560px"
      boxShadow={editing ? "0 0 60px rgba(0,229,255,0.08)" : `0 0 60px rgba(255,230,0,0.08), 0 0 0 1px ${C.border}`}
      headerBg={editing ? "rgba(0,229,255,0.04)" : "rgba(255,230,0,0.04)"}
      submitLabel={editing ? "SIMPAN PERUBAHAN" : "SIMPAN"}
      loading={loading}
      onClose={onClose}
      onSubmit={submit}
      footerStart={error && <span role="alert" style={{ ...mono, fontSize: "0.68rem", color: C.magenta }}>⚠ {error}</span>}
    >
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "0.75rem" }}>
        <div>
          <label htmlFor="vip-name" style={labelS}>NAMA *</label>
          <input id="vip-name" autoFocus maxLength={40} value={form.name} onChange={(e) => set("name", e.target.value)}
            style={{ ...inputS, ...(errors.name && { border: `1px solid ${C.magenta}` }) }} />
          <FieldError C={C} message={errors.name} />
        </div>
        <div>
          <label htmlFor="vip-mlid" style={labelS}>ID ML *</label>
          <input id="vip-mlid" maxLength={30} placeholder="123456789 (1234)" value={form.mlId} onChange={(e) => set("mlId", e.target.value)}
            style={{ ...inputS, ...(errors.mlId && { border: `1px solid ${C.magenta}` }) }} />
          <FieldError C={C} message={errors.mlId} />
        </div>
        <div>
          <label style={labelS}>TANGGAL *</label>
          <div style={{ display: "flex", gap: "0.4rem" }}>
            <DatePicker value={form.date} onChange={(val) => set("date", val)} ariaLabel="Tanggal" style={inputS} />
            <input type="time" aria-label="Jam" value={form.time} onChange={(e) => set("time", e.target.value)}
              style={{ ...inputS, width: "100px", flexShrink: 0 }} />
          </div>
          <FieldError C={C} message={errors.date} />
        </div>
        <div>
          <label htmlFor="vip-donate" style={labelS}>DONATE (RP) *</label>
          <input id="vip-donate" inputMode="numeric" placeholder="50.000" aria-describedby="vip-donate-hint"
            value={form.donate === "" ? "" : formatRupiahInput(form.donate)}
            onChange={(e) => set("donate", toRawDigits(e.target.value))}
            style={{ ...inputS, ...(errors.donate && { border: `1px solid ${C.magenta}` }) }} />
          {errors.donate
            ? <FieldError C={C} message={errors.donate} />
            : <div id="vip-donate-hint" style={{ ...mono, fontSize: "0.62rem", marginTop: 4, color: C.cyan }}>= {autoTotal} match ({fmtRp(matchPrice)} / match)</div>}
        </div>
        <div>
          <label htmlFor="vip-total" style={labelS}>JUMLAH MATCH</label>
          <input id="vip-total" inputMode="numeric" placeholder={`Otomatis: ${autoTotal}`} aria-describedby="vip-total-hint"
            value={form.matchTotal} onChange={(e) => set("matchTotal", toRawDigits(e.target.value))} style={inputS} />
          <div id="vip-total-hint" style={{ ...mono, fontSize: "0.62rem", marginTop: 4, color: form.matchTotal === "" ? C.muted : C.magenta }}>
            {form.matchTotal === "" ? "Kosongkan = ikut harga per match" : `Manual (promo) — otomatis ${autoTotal}`}
          </div>
        </div>
        <div>
          <label htmlFor="vip-status" style={labelS}>STATUS</label>
          <select id="vip-status" value={form.status} onChange={(e) => set("status", e.target.value)} style={inputS}>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
        {editing && (
          <div>
            <label htmlFor="vip-played" style={labelS}>MATCH DIMAINKAN</label>
            <MatchSelect C={C} id="vip-played" label="Match dimainkan" value={Math.min(form.matchPlayed, total)} max={total}
              disabled={!total} format={(n) => `${n} / ${total}`} onChange={(n) => set("matchPlayed", n)}
              style={{ ...inputS, display: "flex" }} />
            <div style={{ ...mono, fontSize: "0.62rem", marginTop: 4, color: C.muted }}>
              Sisa {Math.max(0, total - form.matchPlayed)} match
            </div>
          </div>
        )}
      </div>
      <div>
        <label htmlFor="vip-note" style={labelS}>NOTE</label>
        <textarea id="vip-note" rows={3} maxLength={200} placeholder="Opsional" value={form.note}
          onChange={(e) => set("note", e.target.value)} style={{ ...inputS, resize: "vertical", lineHeight: 1.5 }} />
      </div>
    </OrderModalShell>,
    document.body,
  );
};

// ── Baris tabel ──
const VipRow = ({ vip, number, index, C, matchPrice, onPatch, onEdit, onDelete, onShowNote }) => {
  const td = { ...cell(false, C), verticalAlign: "middle" };
  const total = totalOf(vip, matchPrice);
  const played = Math.min(vip.matchPlayed || 0, total);
  const left = total - played;

  return (
    <tr style={{ borderBottom: `1px solid ${C.border}`, background: index % 2 === 0 ? "transparent" : C.rowAlt }}>
      <td style={{ ...td, color: C.muted, fontSize: "0.72rem" }}>{number}</td>
      <td style={{ ...cell(true, C), verticalAlign: "middle" }}>{vip.name}</td>
      <td style={td}>{fmtDate(vip.date || vip.createdAt)}</td>
      <td style={{ ...td, fontVariantNumeric: "tabular-nums" }}>{fmtTime(vip.date || vip.createdAt)}</td>
      <td style={{ ...td, color: C.text, fontVariantNumeric: "tabular-nums" }}>{vip.mlId}</td>
      <td style={{ ...cell(true, C), verticalAlign: "middle", fontVariantNumeric: "tabular-nums" }}>{fmtRp(vip.donate)}</td>
      <td style={td}>
        {total > 0 ? (
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <MatchSelect C={C} id={`vip-played-${vip.id}`} label={`Match dimainkan ${vip.name}`}
              value={played} max={total} onChange={(n) => onPatch(vip, { matchPlayed: n })} style={{ minWidth: 44 }} />
            <span style={{ color: C.text, fontVariantNumeric: "tabular-nums" }}>/ {total}</span>
            {isCustomTotal(vip) && (
              <span title="Jumlah match diatur manual (promo)" aria-label="Jumlah match diatur manual (promo)" role="img"
                style={{ display: "inline-flex", color: C.magenta, flexShrink: 0 }}>
                <BadgePercent size={15} strokeWidth={2} aria-hidden="true" />
              </span>
            )}
          </div>
        ) : "—"}
      </td>
      <td style={{ ...td, fontWeight: 900, fontVariantNumeric: "tabular-nums", color: left ? C.cyan : C.muted }}>
        {total > 0 ? (left ? left : "HABIS") : "—"}
      </td>
      <td style={td}>
        {vip.note ? (
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span title={vip.note} style={{ display: "block", maxWidth: 140, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", color: C.text }}>
              {vip.note}
            </span>
            {vip.note.length > NOTE_LIMIT && (
              <IconBtn C={C} hover={C.cyan} title="Lihat note lengkap" onClick={() => onShowNote(vip)}><Eye size={12} strokeWidth={2} /></IconBtn>
            )}
          </div>
        ) : "—"}
      </td>
      <td style={td}>
        <StatusBadge status={vip.status || "PENDING"} onClick={() => onPatch(vip, { status: STATUS_CYCLE[vip.status] || "PENDING" })} />
      </td>
      <td style={{ ...td, textAlign: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6, justifyContent: "center" }}>
          <IconBtn C={C} hover={C.cyan} title={`Edit ${vip.name}`} onClick={() => onEdit(vip)}><Pencil size={13} strokeWidth={1.5} /></IconBtn>
          <IconBtn C={C} hover={C.magenta} title={`Hapus ${vip.name}`} onClick={() => onDelete(vip)}><Trash2 size={13} strokeWidth={1.5} /></IconBtn>
        </div>
      </td>
    </tr>
  );
};

const VipPage = () => {
  const C = useDataPageColors();
  const { theme } = useTheme();
  const [vips, setVips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [flash, setFlash] = useState("");
  const [matchPrice, setMatchPrice] = useState(DEFAULT_MATCH_PRICE);
  const [priceDraft, setPriceDraft] = useState(null); // null = tidak sedang edit
  const [priceSaving, setPriceSaving] = useState(false);
  const [priceError, setPriceError] = useState("");
  const [modal, setModal] = useState(null); // { vip } (edit) | { vip: null } (tambah)
  const [modalSaving, setModalSaving] = useState(false);
  const [modalError, setModalError] = useState("");
  const [noteTarget, setNoteTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useTablePageSize("jokicalm_vip_page_size", 10);

  useEffect(() => {
    getVips()
      .then((res) => {
        setVips(res.data);
        if (res.matchPrice > 0) setMatchPrice(res.matchPrice);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!flash) return;
    const t = setTimeout(() => setFlash(""), 1000); // sama seperti modal sukses di halaman Data
    return () => clearTimeout(t);
  }, [flash]);

  const totals = useMemo(() => vips.reduce((acc, v) => {
    const total = totalOf(v, matchPrice);
    acc.donate += v.donate || 0;
    acc.matches += total;
    acc.left += total - Math.min(v.matchPlayed || 0, total);
    return acc;
  }, { donate: 0, matches: 0, left: 0 }), [vips, matchPrice]);

  // Nomor urut mengikuti urutan data (bukan hasil filter)
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return vips
      .map((vip, i) => ({ vip, number: i + 1 }))
      .filter(({ vip }) => {
        if (q && !vip.name.toLowerCase().includes(q) && !vip.mlId.toLowerCase().includes(q)) return false;
        if (filters.status && (vip.status || "PENDING") !== filters.status) return false;
        const day = toLocalISODate(vip.date || vip.createdAt);
        if (filters.dateFrom && day < filters.dateFrom) return false;
        if (filters.dateTo && day > filters.dateTo) return false;
        return true;
      });
  }, [vips, query, filters]);
  const filtered = Boolean(query.trim() || filters.dateFrom || filters.dateTo || filters.status);

  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pageStart = (currentPage - 1) * pageSize;
  const pageRows = rows.slice(pageStart, pageStart + pageSize);

  const sortList = (list) => [...list].sort((a, b) =>
    new Date(a.date || a.createdAt) - new Date(b.date || b.createdAt) ||
    new Date(a.createdAt) - new Date(b.createdAt));

  // Ubah status / match dimainkan: tampilan langsung berubah (tanpa loading/kedip),
  // kalau server gagal nilainya dikembalikan.
  const patchVip = async (vip, patch) => {
    setError("");
    setVips((list) => list.map((v) => (v.id === vip.id ? { ...v, ...patch } : v)));
    try {
      await updateVip(vip.id, patch);
    } catch (err) {
      setVips((list) => list.map((v) => (v.id === vip.id ? { ...v, ...Object.fromEntries(Object.keys(patch).map((k) => [k, vip[k]])) } : v)));
      setError(err.message);
    }
  };

  const submitModal = async (body) => {
    setModalSaving(true);
    setModalError("");
    try {
      if (modal.vip) {
        const res = await updateVip(modal.vip.id, body);
        setVips((list) => sortList(list.map((v) => (v.id === res.data.id ? res.data : v))));
        setFlash(`VIP "${res.data.name}" diperbarui.`);
      } else {
        const res = await createVip(body);
        setVips((list) => sortList([...list, res.data]));
        setFlash(`"${res.data.name}" ditambahkan sebagai VIP.`);
        setQuery("");
      }
      setModal(null);
    } catch (err) {
      setModalError(err.message);
    } finally {
      setModalSaving(false);
    }
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await deleteVip(deleteTarget.id);
      setVips((list) => list.filter((v) => v.id !== deleteTarget.id));
      setFlash(`VIP "${deleteTarget.name}" dihapus.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleteTarget(null);
      setDeleting(false);
    }
  };

  const savePrice = async (event) => {
    event?.preventDefault();
    const price = Number(toRawDigits(String(priceDraft)));
    if (!Number.isSafeInteger(price) || price < 1) return setPriceError("Isi angka, mis. 5000.");
    setPriceSaving(true);
    setPriceError("");
    try {
      const res = await updateVipMatchPrice(price);
      setMatchPrice(res.matchPrice);
      setPriceDraft(null);
      setFlash("Harga per match tersimpan.");
    } catch (err) {
      setPriceError(err.message);
    } finally {
      setPriceSaving(false);
    }
  };

  const statCard = (title, value, color, sub) => (
    <div style={glassCard(color, C)}>
      <div style={{ ...mono, fontSize: "0.58rem", fontWeight: 900, letterSpacing: "3px", color: C.muted }}>{title}</div>
      <div style={{ ...mono, fontSize: "clamp(1.3rem, 3vw, 1.75rem)", fontWeight: 900, color, marginTop: 6, textShadow: glow(theme, `0 0 18px ${color}50`) }}>
        {loading ? <Skeleton w={90} h={24} /> : value}
      </div>
      {sub && <div style={{ ...mono, fontSize: "0.62rem", color: C.muted, marginTop: 4 }}>{loading ? "" : sub}</div>}
    </div>
  );

  return (
    <div style={{ padding: "clamp(1rem, 4vw, 2.5rem)", background: C.bg, minHeight: "100vh", position: "relative", overflow: "hidden" }}>
      <CircuitBg />
      <CornerGlow />

      {/* Header */}
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", flexWrap: "wrap", gap: "1rem", marginBottom: "1.75rem", position: "relative", zIndex: 1 }}>
        <div>
          <div style={{ ...mono, fontSize: "0.6rem", fontWeight: 700, letterSpacing: "4px", color: C.muted, marginBottom: 4 }}>
            MEMBER DONATE
          </div>
          <h1 style={{
            ...mono, fontSize: "clamp(2rem, 8vw, 4rem)", fontWeight: 900, color: C.yellow, margin: 0,
            letterSpacing: "-2px", textTransform: "uppercase", lineHeight: 0.9, textShadow: glow(theme, `0 0 40px ${C.yellow}60`),
          }}>
            VIP
          </h1>
          <div style={{ width: 40, height: 2, background: C.yellow, marginTop: 10, boxShadow: glow(theme, `0 0 10px ${C.yellow}`) }} />
        </div>
        <button type="button" onClick={() => { setModalError(""); setModal({ vip: null }); }} disabled={loading} style={{
          ...mono, display: "inline-flex", alignItems: "center", gap: 6, background: C.yellow, border: `1px solid ${C.yellow}`,
          color: "#000", padding: "0 1.1rem", height: 38, fontWeight: 900, fontSize: "0.72rem", letterSpacing: "2px",
          cursor: loading ? "not-allowed" : "pointer", opacity: loading ? 0.6 : 1, boxShadow: glow(theme, `0 0 14px ${C.yellow}40`),
        }}>
          <Plus size={14} strokeWidth={3} aria-hidden="true" /> TAMBAH VIP
        </button>
      </div>

      {/* Ringkasan */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem", marginBottom: "1.25rem", position: "relative", zIndex: 1 }}>
        {statCard("TOTAL VIP", vips.length, C.yellow)}
        {statCard("TOTAL DONATE", fmtRp(totals.donate), C.green)}
        {statCard("TOTAL MATCH", totals.matches, C.cyan, `Sisa ${totals.left} match`)}
        <div style={glassCard(C.magenta, C)}>
          <div style={{ ...mono, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
            <span style={{ fontSize: "0.58rem", fontWeight: 900, letterSpacing: "3px", color: C.muted }}>HARGA / MATCH</span>
            {priceDraft === null && !loading && (
              <IconBtn C={C} hover={C.magenta} title="Ubah harga per match" onClick={() => { setPriceDraft(String(matchPrice)); setPriceError(""); }}>
                <Pencil size={13} strokeWidth={1.5} />
              </IconBtn>
            )}
          </div>
          {priceDraft === null ? (
            <div style={{ ...mono, fontSize: "clamp(1.3rem, 3vw, 1.75rem)", fontWeight: 900, color: C.magenta, marginTop: 6, textShadow: glow(theme, `0 0 18px ${C.magenta}50`) }}>
              {loading ? <Skeleton w={90} h={24} /> : fmtRp(matchPrice)}
            </div>
          ) : (
            <form onSubmit={savePrice} style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 6 }}>
              <input autoFocus aria-label="Harga per match" inputMode="numeric" disabled={priceSaving}
                value={priceDraft === "" ? "" : formatRupiahInput(toRawDigits(String(priceDraft)))}
                onChange={(e) => setPriceDraft(toRawDigits(e.target.value))}
                onKeyDown={(e) => { if (e.key === "Escape") setPriceDraft(null); }}
                style={{ ...getInputS(C), width: "100%", minWidth: 0, height: 32, boxSizing: "border-box", background: C.trackBg }} />
              <IconBtn C={C} hover={C.green} title="Simpan harga" onClick={savePrice} disabled={priceSaving}><Check size={15} strokeWidth={2} /></IconBtn>
              <IconBtn C={C} hover={C.magenta} title="Batal" onClick={() => setPriceDraft(null)} disabled={priceSaving}><X size={15} strokeWidth={2} /></IconBtn>
            </form>
          )}
          <div role={priceError ? "alert" : undefined} style={{ ...mono, fontSize: "0.62rem", color: priceError ? C.magenta : C.muted, marginTop: 4 }}>
            {priceError ? `⚠ ${priceError}` : "VIP tanpa jumlah match manual ikut harga ini."}
          </div>
        </div>
      </div>

      {/* Filter + cari */}
      <div style={{ marginBottom: "0.75rem", position: "relative", zIndex: 2 }}>
        <VipFilterBar C={C} filters={filters} query={query}
          onQueryChange={(value) => { setQuery(value); setPage(1); }}
          onChange={(patch) => { setFilters((f) => ({ ...f, ...patch })); setPage(1); }}
          onReset={() => { setFilters(EMPTY_FILTERS); setQuery(""); setPage(1); }} />
      </div>

      {/* Tabel (gaya sama dengan tabel order di halaman Data) */}
      <div style={{ border: `1px solid ${C.yellow}60`, overflow: "hidden", position: "relative", zIndex: 1 }}>
        <div style={{ overflowX: "auto" }}>
          <table aria-busy={loading} style={{ borderCollapse: "collapse", minWidth: "1020px", width: "100%" }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${C.border}` }}>
                {columns.map((col) => (
                  <th key={col.label} scope="col" style={{
                    ...mono, padding: "0.7rem 0.875rem", fontSize: "0.6rem", letterSpacing: "2px", textAlign: "left",
                    width: col.width, minWidth: col.width, color: C.yellow, borderRight: `1px solid ${C.border}`,
                    background: C.bg, fontWeight: 900, whiteSpace: "nowrap",
                  }}>
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading && <SkeletonRows rows={5} cols={columns.length} />}
              {!loading && !rows.length && (
                <tr>
                  <td colSpan={columns.length} style={{ ...mono, padding: "2.5rem", textAlign: "center", color: C.text, fontWeight: 700, letterSpacing: "4px", fontSize: "0.72rem" }}>
                    {filtered ? "TIDAK ADA VIP YANG COCOK" : "BELUM ADA VIP"}
                  </td>
                </tr>
              )}
              {!loading && pageRows.map(({ vip, number }, index) => (
                <VipRow key={vip.id} vip={vip} number={number} index={index} C={C} matchPrice={matchPrice}
                  onPatch={patchVip}
                  onEdit={(v) => { setModalError(""); setModal({ vip: v }); }}
                  onDelete={setDeleteTarget}
                  onShowNote={setNoteTarget} />
              ))}
            </tbody>
          </table>
        </div>
        <TablePagination C={C} page={currentPage} totalPages={totalPages} onPageChange={setPage}
          pageSize={pageSize} totalRows={rows.length} rowCount={loading ? 0 : pageRows.length} unit="VIP"
          loading={loading} onPageSizeChange={(size) => { setPage(1); setPageSize(size); }} />
      </div>

      {modal && (
        <VipFormModal
          key={modal.vip?.id || "new"}
          vip={modal.vip}
          matchPrice={matchPrice}
          loading={modalSaving}
          error={modalError}
          onClose={() => { if (!modalSaving) setModal(null); }}
          onSubmit={submitModal}
        />
      )}
      {deleteTarget && createPortal(
        <ConfirmModal
          open
          title="HAPUS VIP"
          message={`Hapus "${deleteTarget.name}" (${deleteTarget.mlId}) dari daftar VIP?`}
          confirmText="HAPUS"
          variant="danger"
          loading={deleting}
          onConfirm={confirmDelete}
          onCancel={() => { if (!deleting) setDeleteTarget(null); }}
        />,
        document.body,
      )}
      {/* Notifikasi: modal sama seperti halaman Data */}
      {flash && createPortal(
        <ConfirmModal
          open
          variant="success"
          title="BERHASIL"
          message={flash}
          confirmText="OK"
          hideCancel
          onConfirm={() => setFlash("")}
          onCancel={() => setFlash("")}
        />,
        document.body,
      )}
      {error && createPortal(
        <ConfirmModal
          open
          variant="danger"
          title="GAGAL"
          message={error}
          confirmText="OK"
          hideCancel
          onConfirm={() => setError("")}
          onCancel={() => setError("")}
        />,
        document.body,
      )}
      {noteTarget && createPortal(
        <ConfirmModal
          open
          title={`NOTE — ${noteTarget.name}`}
          message={noteTarget.note}
          confirmText="TUTUP"
          variant="info"
          hideCancel
          onConfirm={() => setNoteTarget(null)}
          onCancel={() => setNoteTarget(null)}
        />,
        document.body,
      )}
    </div>
  );
};

export default VipPage;
