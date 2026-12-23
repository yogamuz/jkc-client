import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { C } from "../../constants/dataPage.constants";

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];
const DAYS = ["M", "S", "R", "K", "J", "S", "M"];

// Minimal jumlah hari bulan sebelumnya yang ditampilkan di atas grid
const PREV_DAYS_MIN = 7;

const DatePicker = ({ value, onChange, style = {}, locale = "id-ID", ariaLabel, fontFamily = "monospace", calendarFooter }) => {
  const english = locale === "en-GB";
  const today = new Date();

  const parseVal = () => {
    if (value) {
      const d = new Date(value + "T00:00:00");
      if (!isNaN(d)) return d;
    }
    return today;
  };

  const [open, setOpen] = useState(false);
  const [view, setView] = useState(() => {
    const d = parseVal();
    return { year: d.getFullYear(), month: d.getMonth() };
  });
  const [pos, setPos] = useState({ top: 0, left: 0 });
  const triggerRef = useRef(null);
  const calendarRef = useRef(null);

  // Hitung posisi dropdown berdasarkan posisi trigger button
  const updatePos = () => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    setPos({
      top: rect.bottom + window.scrollY + 4,
      // Kalender selebar 230px, jangan sampai keluar dari sisi kanan layar
      left: Math.max(8, Math.min(rect.left, document.documentElement.clientWidth - 238)) + window.scrollX,
    });
  };

  // Tutup kalender kalau klik di luar
  useEffect(() => {
    if (!open) return;
    const handler = (e) => {
      if (
        triggerRef.current &&
        !triggerRef.current.contains(e.target) &&
        calendarRef.current &&
        !calendarRef.current.contains(e.target)
      )
        setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  // Sinkron view kalau value berubah dari luar
  useEffect(() => {
    const d = parseVal();
    setView({ year: d.getFullYear(), month: d.getMonth() });
  }, [value]);

  const handleOpen = () => {
    updatePos();
    setOpen((o) => !o);
  };

  const selected = value ? new Date(value + "T00:00:00") : null;
  const label = selected
    ? selected.toLocaleDateString(locale, {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : english ? "Select date" : "Pilih tanggal";

  const prevMonth = () =>
    setView((v) =>
      v.month === 0
        ? { year: v.year - 1, month: 11 }
        : { year: v.year, month: v.month - 1 },
    );
  const nextMonth = () =>
    setView((v) =>
      v.month === 11
        ? { year: v.year + 1, month: 0 }
        : { year: v.year, month: v.month + 1 },
    );
  const goToday = () => {
    const t = new Date();
    const mm = String(t.getMonth() + 1).padStart(2, "0");
    const dd = String(t.getDate()).padStart(2, "0");
    setView({ year: t.getFullYear(), month: t.getMonth() });
    onChange(`${t.getFullYear()}-${mm}-${dd}`);
    setOpen(false);
  };

  // Bulan & tahun sebelum bulan yang sedang ditampilkan
  const prevView =
    view.month === 0
      ? { year: view.year - 1, month: 11 }
      : { year: view.year, month: view.month - 1 };

  // Isi grid: hari bulan sebelumnya (redup) + hari bulan ini
  const buildDays = () => {
    const firstDay = new Date(view.year, view.month, 1);
    const startDow = (firstDay.getDay() + 6) % 7;
    const daysInMonth = new Date(view.year, view.month + 1, 0).getDate();
    const prevDaysInMonth = new Date(view.year, view.month, 0).getDate();
    // startDow + 7 supaya tanggal 1 selalu jatuh tepat di awal baris
    const leading = startDow + PREV_DAYS_MIN;
    const cells = [];
    for (let i = 0; i < leading; i++) {
      cells.push({ day: prevDaysInMonth - leading + 1 + i, prev: true });
    }
    for (let d = 1; d <= daysInMonth; d++) cells.push({ day: d, prev: false });
    return cells;
  };

  const selectDay = (day) => {
    if (!day) return;
    const mm = String(view.month + 1).padStart(2, "0");
    const dd = String(day).padStart(2, "0");
    onChange(`${view.year}-${mm}-${dd}`);
    setOpen(false);
  };

  const selectPrevDay = (day) => {
    const mm = String(prevView.month + 1).padStart(2, "0");
    const dd = String(day).padStart(2, "0");
    onChange(`${prevView.year}-${mm}-${dd}`);
    setOpen(false);
  };

  const isSelected = (day, prev = false) => {
    if (!selected || !day) return false;
    const ref = prev ? prevView : view;
    return (
      selected.getFullYear() === ref.year &&
      selected.getMonth() === ref.month &&
      selected.getDate() === day
    );
  };

  const isToday = (day) => {
    if (!day) return false;
    return (
      today.getFullYear() === view.year &&
      today.getMonth() === view.month &&
      today.getDate() === day
    );
  };

  const cells = buildDays();

  const BASE = {
    background: "#0A0A0C",
    border: `1px solid ${C.border}`,
    color: C.text,
    padding: "5px 10px",
    fontSize: "0.75rem",
    fontFamily,
    outline: "none",
    cursor: "pointer",
    textAlign: "left",
    width: "100%",
    ...style,
  };

  const calendar = open
    ? createPortal(
        <div
          ref={calendarRef}
          style={{
            position: "absolute",
            top: pos.top,
            left: pos.left,
            zIndex: 99999,
            background: "#131318",
            border: `1px solid ${C.border}`,
            boxShadow: `0 8px 32px rgba(0,0,0,0.85)`,
            padding: "0.75rem",
            width: "230px",
            userSelect: "none",
          }}
        >
          {/* Nav bulan */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: "0.5rem",
            }}
          >
            <button onClick={prevMonth} style={navBtn}>
              ‹
            </button>
            <span
              style={{
                fontSize: "0.7rem",
                fontWeight: 900,
                color: C.yellow,
                fontFamily,
                letterSpacing: "1px",
              }}
            >
              {english ? new Date(view.year, view.month, 1).toLocaleDateString(locale, { month: "short" }) : MONTHS[view.month]} {view.year}
            </span>
            <button onClick={nextMonth} style={navBtn}>
              ›
            </button>
          </div>

          {/* Header hari */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(7, 1fr)",
              gap: "2px",
              marginBottom: "4px",
            }}
          >
            {(english ? ["M", "T", "W", "T", "F", "S", "S"] : DAYS).map((d, i) => (
              <div
                key={i}
                style={{
                  textAlign: "center",
                  fontSize: "0.55rem",
                  color: C.muted,
                  fontWeight: 900,
                  fontFamily,
                }}
              >
                {d}
              </div>
            ))}
          </div>

          {/* Grid tanggal */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(7, 1fr)",
              gap: "2px",
            }}
          >
            {cells.map(({ day, prev }, i) => {
              const sel = isSelected(day, prev);
              const tod = !prev && isToday(day);
              return (
                <button
                  key={i}
                  onClick={() => (prev ? selectPrevDay(day) : selectDay(day))}
                  disabled={!day}
                  style={{
                    background: sel ? C.yellow : "transparent",
                    border:
                      tod && !sel
                        ? `1px solid ${C.yellow}60`
                        : "1px solid transparent",
                    color: sel ? "#000" : prev ? C.muted : C.text,
                    opacity: prev && !sel ? 0.45 : 1,
                    fontSize: "0.7rem",
                    fontFamily,
                    fontWeight: sel ? 900 : 400,
                    padding: "4px 0",
                    cursor: day ? "pointer" : "default",
                    textAlign: "center",
                    borderRadius: "2px",
                  }}
                >
                  {day || ""}
                </button>
              );
            })}
          </div>

          {/* Tombol Hari ini */}
          <button
            onClick={goToday}
            style={{
              marginTop: "0.5rem",
              width: "100%",
              background: "transparent",
              border: `1px solid ${C.border}`,
              color: C.muted,
              fontSize: "0.6rem",
              fontWeight: 900,
              letterSpacing: "1.5px",
              padding: "4px",
              cursor: "pointer",
              fontFamily,
            }}
          >
            {english ? "TODAY" : "HARI INI"}
          </button>
          {calendarFooter}
        </div>,
        document.body,
      )
    : null;

  return (
    <div
      ref={triggerRef}
      style={{ position: "relative", display: "inline-block" }}
    >
      <button type="button" aria-label={ariaLabel} onClick={handleOpen} style={BASE}>
        {label}
      </button>
      {calendar}
    </div>
  );
};

const navBtn = {
  background: "transparent",
  border: "none",
  color: "#9A9A9A",
  cursor: "pointer",
  fontSize: "1rem",
  fontWeight: 900,
  padding: "0 6px",
  lineHeight: 1,
};

export default DatePicker;
