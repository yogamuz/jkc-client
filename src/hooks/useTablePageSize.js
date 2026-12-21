import { useState } from "react";
import { PAGE_SIZES } from "../constants/dataPage.constants";

const useTablePageSize = (storageKey, defaultSize = 25) => {
  const [pageSize, setPageSize] = useState(() => {
    try {
      const saved = Number(localStorage.getItem(storageKey));
      if (PAGE_SIZES.includes(saved)) return saved;
    } catch {
      // A blocked browser store still allows changing the size for this visit.
    }
    return defaultSize;
  });

  const savePageSize = (size) => {
    setPageSize(size);
    try {
      localStorage.setItem(storageKey, String(size));
    } catch {
      // Keep the selected size in the open table.
    }
  };

  return [pageSize, savePageSize];
};

export default useTablePageSize;
