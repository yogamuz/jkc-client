import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const mono = { fontFamily: "'Courier New', monospace" };

// ── Dropdown angka match: maksimal 10 pilihan terlihat, sisanya scroll ──
// (select bawaan browser tidak bisa dibatasi tingginya). Daftar dirender di
// document.body supaya tidak terpotong tabel/modal yang overflow-nya tersembunyi.
const VISIBLE_OPTIONS = 10;
const OPTION_H = 28;
const MatchSelect = ({ C, value, max, onChange, label, id, disabled, format = (n) => n, colorOf, style }) => {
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
        <ul ref={listRef} id={listId} className="jc-match-list" role="listbox" aria-label={label}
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
                  color: colorOf?.(n) ?? (selected ? C.cyan : C.text),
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

export default MatchSelect;
