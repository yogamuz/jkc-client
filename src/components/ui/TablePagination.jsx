import { ChevronLeft, ChevronRight } from "lucide-react";

const TablePagination = ({ C, page, totalPages, onPageChange, loading }) => {
  if (totalPages <= 1) return null;
  const button = {
    display: "inline-grid", placeItems: "center", width: 32, height: 32,
    border: `1px solid ${C.border}`, background: "transparent", color: C.text,
  };
  return (
    <nav aria-label="Halaman tabel" style={{
      display: "flex", alignItems: "center", justifyContent: "flex-end",
      padding: "0.75rem", gap: 8, color: C.text, position: "relative", zIndex: 1,
    }}>
      <button type="button" aria-label="Halaman sebelumnya" style={button}
        disabled={loading || page <= 1} onClick={() => onPageChange(page - 1)}>
        <ChevronLeft size={18} aria-hidden="true" />
      </button>
      <span aria-live="polite">{page} / {totalPages}</span>
      <button type="button" aria-label="Halaman berikutnya" style={button}
        disabled={loading || page >= totalPages} onClick={() => onPageChange(page + 1)}>
        <ChevronRight size={18} aria-hidden="true" />
      </button>
    </nav>
  );
};

export default TablePagination;
