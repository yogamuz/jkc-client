import { mono, PAGE_SIZES } from "./spenders.utils";

const SpenderPagination = ({
  C,
  perPage,
  setPerPage,
  setPage,
  safePage,
  totalPages,
  pageStart,
  total,
}) => {
  const pagerBtn = (disabled) => ({
    ...mono,
    background: "transparent",
    border: `1px solid ${C.border}`,
    color: C.text,
    padding: "3px 10px",
    fontSize: "0.65rem",
    fontWeight: 900,
    cursor: disabled ? "not-allowed" : "pointer",
    opacity: disabled ? 0.4 : 1,
  });

  return (
    <div
      style={{
        ...mono,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: "0.75rem",
        marginTop: "1rem",
        fontSize: "0.68rem",
        color: C.muted,
      }}
    >
      <label style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
        PER HALAMAN
        <select
          value={perPage}
          onChange={(e) => {
            setPerPage(Number(e.target.value));
            setPage(1);
          }}
          style={{
            ...mono,
            background: C.trackBg,
            color: C.text,
            border: `1px solid ${C.border}`,
            padding: "3px 6px",
            fontSize: "0.68rem",
          }}
        >
          {PAGE_SIZES.map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </label>
      <span>
        {pageStart + 1}-{Math.min(pageStart + perPage, total)} dari {total}
      </span>
      <span style={{ display: "inline-flex", gap: 6, alignItems: "center" }}>
        <button
          type="button"
          disabled={safePage <= 1}
          onClick={() => setPage(safePage - 1)}
          style={pagerBtn(safePage <= 1)}
        >
          PREV
        </button>
        <span>
          {safePage}/{totalPages}
        </span>
        <button
          type="button"
          disabled={safePage >= totalPages}
          onClick={() => setPage(safePage + 1)}
          style={pagerBtn(safePage >= totalPages)}
        >
          NEXT
        </button>
      </span>
    </div>
  );
};

export default SpenderPagination;
