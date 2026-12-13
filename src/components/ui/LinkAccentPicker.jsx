import { useEffect, useId, useRef, useState } from "react";
import { Check } from "lucide-react";
import { getLinkAccentColor, getLinkSubtextColor, isLinkAccentHex, linkAccents } from "../../constants/linkAccents";

const LinkAccentPicker = ({ value, index, onChange, disabled, colors, theme, buttonAccent }) => {
  const [open, setOpen] = useState(false);
  const [alignLeft, setAlignLeft] = useState(false);
  const [customColor, setCustomColor] = useState("");
  const pickerRef = useRef(null);
  const buttonRef = useRef(null);
  const panelId = useId();
  const selectedAccent = linkAccents.find((accent) => accent.value === value);
  const isLight = theme === "light";
  const resolveColor = (option) => buttonAccent
    ? getLinkSubtextColor(option, isLight, buttonAccent)
    : getLinkAccentColor(option, index, isLight);
  const activeColor = resolveColor(value);
  const pickerLabel = buttonAccent ? "Warna teks bawah tombol" : "Warna tombol";
  const activeLabel = isLinkAccentHex(value) ? value : selectedAccent?.label || "Otomatis";
  const validCustomColor = isLinkAccentHex(customColor);
  const options = [{ value: "auto", label: "Otomatis" }, ...linkAccents];
  const swatch = (color, size) => ({
    display: "inline-block",
    flexShrink: 0,
    width: size,
    height: size,
    background: color,
    borderRadius: "50%",
    border: `1px solid ${colors.border}`,
  });

  useEffect(() => {
    if (!open) return;
    const closeOutside = (event) => {
      if (!pickerRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [open]);

  const closePicker = () => {
    setOpen(false);
    buttonRef.current?.focus();
  };

  return (
    <div
      ref={pickerRef}
      style={{ position: "relative", display: "inline-flex" }}
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) closePicker();
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        disabled={disabled}
        aria-label={`${pickerLabel}: ${activeLabel}`}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onClick={(event) => {
          setAlignLeft(event.currentTarget.getBoundingClientRect().right < 168);
          setCustomColor(isLinkAccentHex(value) ? value : activeColor);
          setOpen((current) => !current);
        }}
        style={{ ...swatch(activeColor, 24), cursor: "pointer" }}
      />
      {open && !disabled && (
        <div
          id={panelId}
          role="group"
          aria-label={pickerLabel}
          style={{
            position: "absolute", top: "calc(100% + 4px)", [alignLeft ? "left" : "right"]: 0, zIndex: 5,
            width: "9rem", padding: "0.25rem", display: "grid", gap: "2px",
            background: colors.panel, border: `1px solid ${colors.border}`,
            borderRadius: "6px", boxShadow: "0 4px 12px #0003",
          }}
        >
          {options.map((accent) => (
            <button
              key={accent.value}
              type="button"
              aria-pressed={value === accent.value}
              onClick={() => { onChange(accent.value); closePicker(); }}
              style={{
                display: "flex", alignItems: "center", gap: "0.4rem", padding: "0.25rem",
                background: value === accent.value ? colors.bg : "transparent",
                border: 0, color: colors.text, fontSize: "0.72rem", cursor: "pointer",
              }}
            >
              <span aria-hidden="true" style={swatch(resolveColor(accent.value), 12)} />
              {accent.label}
            </button>
          ))}
          <div style={{ borderTop: `1px solid ${colors.border}`, padding: "0.3rem 0.25rem", display: "grid", gap: "0.25rem" }}>
            <span style={{ color: colors.text, fontSize: "0.72rem" }}>Warna Custom</span>
            <div style={{ display: "flex", gap: "0.25rem", alignItems: "center" }}>
              <label
                className="focus-within:outline focus-within:outline-offset-2"
                style={{ ...swatch(validCustomColor ? customColor : activeColor, "1.6rem"), position: "relative", color: colors.text }}
              >
                <input
                  type="color"
                  aria-label="Pilih warna custom"
                  value={validCustomColor ? customColor : activeColor}
                  onChange={(event) => setCustomColor(event.target.value)}
                  style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0, cursor: "pointer" }}
                />
              </label>
              <input
                type="text"
                aria-label="Kode HEX"
                maxLength={7}
                value={customColor}
                onChange={(event) => setCustomColor(event.target.value)}
                style={{ width: "100%", minWidth: 0, color: colors.text, background: colors.bg, border: `1px solid ${colors.border}`, fontSize: "0.72rem", padding: "0.2rem" }}
              />
              <button
                type="button"
                aria-label="Pakai warna kustom"
                disabled={!validCustomColor}
                onClick={() => { onChange(customColor.toLowerCase()); closePicker(); }}
                style={{
                  display: "inline-grid", placeItems: "center", flexShrink: 0, width: "1.6rem", height: "1.6rem",
                  color: colors.text, background: colors.bg, border: `1px solid ${colors.border}`,
                  padding: 0, opacity: validCustomColor ? 1 : 0.5, cursor: validCustomColor ? "pointer" : "default",
                }}
              >
                <Check size={13} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LinkAccentPicker;
