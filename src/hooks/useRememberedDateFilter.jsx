import { useState } from "react";
import ColoredChoice from "../components/ui/ColoredChoice";

const wibDateFormat = new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", day: "numeric", month: "short" });
const wibTimeFormat = new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });

export const readRememberedDateFilter = (filterStorageKey) => {
  if (!filterStorageKey) return null;
  try {
    return JSON.parse(localStorage.getItem(filterStorageKey));
  } catch {
    return null;
  }
};

const useRememberedDateFilter = (filterStorageKey, dateFrom, dateTo, fontFamily) => {
  const [rememberedFilter, setRememberedFilter] = useState(() => readRememberedDateFilter(filterStorageKey));

  const saveRememberedFilter = (value) => {
    setRememberedFilter(value);
    try {
      if (value) localStorage.setItem(filterStorageKey, JSON.stringify(value));
      else localStorage.removeItem(filterStorageKey);
    } catch {
      // Filter tetap tersedia selama halaman terbuka.
    }
  };

  const rememberRange = (from, to, enabled = Boolean(rememberedFilter)) => {
    if (enabled && from && to && from <= to) {
      saveRememberedFilter({ range: { from, to, filteredAt: new Date().toISOString() } });
    }
  };

  const rememberedRange = rememberedFilter?.range;
  const formatRangeDate = (date) => wibDateFormat.format(new Date(`${date}T00:00:00+07:00`)).toLowerCase();
  const lastFilterSummary = rememberedRange
    ? `${formatRangeDate(rememberedRange.from)} - ${formatRangeDate(rememberedRange.to)} ${wibTimeFormat.format(new Date(rememberedRange.filteredAt))} WIB`
    : "";
  const calendarFooter = filterStorageKey && (
    <div style={{ marginTop: "0.5rem", color: "#a1a1aa", fontFamily: fontFamily || "monospace", fontSize: "0.65rem" }}>
      <ColoredChoice
        label="Remember last filter"
        color="#ffe600"
        size={10}
        checked={Boolean(rememberedFilter)}
        onChange={(event) => {
          if (!event.target.checked) saveRememberedFilter(null);
          else if (dateFrom && dateTo && dateFrom <= dateTo) rememberRange(dateFrom, dateTo, true);
          else saveRememberedFilter({ range: null });
        }}
      />
    </div>
  );

  return { rememberRange, calendarFooter, lastFilterSummary };
};

export default useRememberedDateFilter;
