import { useEffect, useState } from "react";
import { useTheme } from "../../context/ThemeContext";
import { tableAction } from "../../constants/dataPage.constants";
import SlidingIndicator from "../ui/SlidingIndicator";
import { apiFetch, useWorkersColors, workerColor } from "./workers.utils";

// Pindah cepat ke worker yang masih punya order unpaid di season yang sama, terbanyak dulu.
const UnpaidWorkerShortcuts = ({ seasonId, version, current, disabled, onSelect }) => {
  const C = useWorkersColors();
  const { theme } = useTheme();
  const [workers, setWorkers] = useState([]);

  // version naik setiap status bayar berubah supaya jumlahnya ikut diperbarui
  useEffect(() => {
    const controller = new AbortController();
    apiFetch(`/api/workers?${new URLSearchParams({ seasonId })}`, controller.signal)
      .then(({ data }) => {
        if (controller.signal.aborted) return;
        setWorkers(data.filter((worker) => worker.unpaidOrders > 0).sort((a, b) =>
          b.unpaidOrders - a.unpaidOrders || b.totalUnpaid - a.totalUnpaid || a.name.localeCompare(b.name)));
      })
      // Hanya jalan pintas: kalau gagal, disembunyikan daripada menampilkan jumlah lama
      .catch(() => { if (!controller.signal.aborted) setWorkers([]); });
    return () => controller.abort();
  }, [seasonId, version]);

  if (!workers.length) return null;
  return (
    <div role="group" aria-label="Worker yang masih unpaid" className="jc-join relative z-[1]"
      style={{ "--jc-join-border": C.border, "--jc-join-bg": C.bg, marginBottom: "1.25rem" }}>
      <SlidingIndicator color={workerColor(current.toUpperCase(), theme)} />
      {workers.map(({ name, unpaidOrders }) => {
        const active = name === current.toUpperCase();
        const color = workerColor(name, theme);
        return (
          <button key={name} type="button" aria-current={active ? "page" : undefined} disabled={disabled || active}
            title={`${unpaidOrders} order unpaid`} onClick={() => onSelect(name)}
            style={{ ...tableAction(C, color), position: "relative", flex: "1 1 auto", height: "34px", padding: "0 22px 0 12px", background: "transparent", color: active ? C.bg : color, cursor: active ? "default" : "pointer" }}>
            <span data-i18n-skip>{name}</span>
            <span style={{
              position: "absolute", top: "3px", right: "3px", minWidth: "14px", height: "14px", padding: "0 3px", borderRadius: "7px",
              background: C.magenta, color: "#FFFFFF", fontSize: "0.52rem", lineHeight: "14px", letterSpacing: 0, textAlign: "center",
            }}>
              {unpaidOrders}
            </span>
          </button>
        );
      })}
    </div>
  );
};

export default UnpaidWorkerShortcuts;
