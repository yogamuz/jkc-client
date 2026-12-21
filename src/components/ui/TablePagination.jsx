import { ChevronLeft, ChevronRight } from "lucide-react";
import { PAGE_SIZES } from "../../constants/dataPage.constants";

const TablePagination = ({ C, page, totalPages, onPageChange, loading, pageSize, onPageSizeChange, totalRows, rowCount, unit = "Order" }) => {
  const showPageSize = Boolean(onPageSizeChange);
  if (!showPageSize && totalPages <= 1) return null;
  const offset = (page - 1) * pageSize;
  const button = {
    display: "inline-grid", placeItems: "center", width: 32, height: 32,
    border: `1px solid ${C.border}`, background: "transparent", color: C.text,
  };
  return (
    <nav aria-label="Halaman tabel" style={{
      display: "flex", alignItems: "center", justifyContent: showPageSize ? "space-between" : "flex-end",
      padding: "0.75rem", gap: 8, color: C.text, position: "relative", zIndex: 1,
      ...(showPageSize && { flexWrap: "wrap", borderTop: `1px solid ${C.border}`, fontFamily: "'Courier New', monospace", fontSize: "0.72rem" }),
    }}>
      {showPageSize && (
        <>
          <label style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
            {unit} per halaman
            <select value={pageSize} disabled={loading} onChange={(event) => onPageSizeChange(Number(event.target.value))}
              style={{ padding: "4px 8px", border: `1px solid ${C.border}`, background: C.trackBg, color: C.text }}>
              {PAGE_SIZES.map((size) => <option key={size} value={size}>{size}</option>)}
            </select>
          </label>
          <span aria-live="polite">{rowCount ? `${offset + 1}–${offset + rowCount} dari ` : ""}{totalRows} {unit === "ID" || unit === "VIP" ? unit : unit.toLowerCase()}</span>
        </>
      )}
      <div style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
        <button type="button" aria-label="Halaman sebelumnya" style={button}
          disabled={loading || page <= 1} onClick={() => onPageChange(page - 1)}>
          <ChevronLeft size={18} aria-hidden="true" />
        </button>
        <span aria-live="polite">{page} / {totalPages}</span>
        <button type="button" aria-label="Halaman berikutnya" style={button}
          disabled={loading || page >= totalPages} onClick={() => onPageChange(page + 1)}>
          <ChevronRight size={18} aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
};

export default TablePagination;
