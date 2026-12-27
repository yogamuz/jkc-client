import { useEffect, useRef } from "react";
import { Download, X } from "lucide-react";

// Digambar dari baris yang sama dengan PDF-nya, bukan <iframe>: browser HP tidak bisa menampilkan PDF di dalam halaman.
// paper: warna kertas yang sedang dipakai di editor; hanya untuk tampilan, file yang didownload tetap putih.
const PdfPreview = ({ pdf, color, paper, C, onDownload, onClose }) => {
  const dialog = useRef(null);

  useEffect(() => {
    if (!dialog.current.open) dialog.current.showModal();
  }, []);

  const buttonStyle = (accent) => ({ display: "grid", placeItems: "center", flexShrink: 0, width: "40px", height: "40px", padding: 0, background: C.bg, border: `1px solid ${accent}`, color: accent, cursor: "pointer" });

  return (
    <dialog
      ref={dialog}
      aria-label="Preview PDF"
      className="qris-preview-dialog"
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && dialog.current.close()}
      style={{ margin: "auto", padding: 0, width: "min(720px, calc(100% - 1.5rem))", maxWidth: "none", maxHeight: "calc(100dvh - 1.5rem)", overflowY: "auto", overscrollBehavior: "contain", background: C.bg, color: C.text, border: `1px solid ${color}`, fontFamily: "'Courier New', monospace" }}
    >
      <div style={{ position: "sticky", top: 0, display: "flex", alignItems: "center", gap: "0.5rem", padding: "0.6rem", background: C.bg, borderBottom: `1px solid ${color}` }}>
        <strong data-i18n-skip style={{ flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", color, fontSize: "0.8rem" }}>{pdf.fileName}</strong>
        <button type="button" aria-label="Download PDF" title="Download PDF" onClick={() => { pdf.doc.save(pdf.fileName); onDownload(); dialog.current.close(); }} style={buttonStyle(color)}>
          <Download size={14} />
        </button>
        <button type="button" aria-label="Tutup preview" onClick={() => dialog.current.close()} style={buttonStyle(C.muted)}>
          <X size={14} />
        </button>
      </div>
      <div data-i18n-skip data-paper={paper} style={{ display: "grid", gap: "0.75rem", padding: "0.75rem" }}>
        {pdf.sheets.map((lines, i) => (
          <section key={i} style={{ background: "var(--paper-bg)", color: "var(--paper-text)", padding: "1rem", fontSize: "0.8rem", lineHeight: 1.4 }}>
            <div style={{ color: "var(--paper-muted)", fontSize: "0.7rem", textAlign: "right" }}>{`PAGE ${i + 1}/${pdf.sheets.length}`}</div>
            {lines.map((line, k) => (
              <p key={k} style={{ margin: "0 auto 0.5rem", maxWidth: `${pdf.columns}ch`, overflowWrap: "anywhere" }}>{line}</p>
            ))}
          </section>
        ))}
      </div>
    </dialog>
  );
};

export default PdfPreview;
