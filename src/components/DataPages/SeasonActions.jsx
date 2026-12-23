import { useState } from "react";
import { createPortal } from "react-dom";
import { Circle, CircleCheck, Trash2 } from "lucide-react";
import ConfirmModal from "../ui/ConfirmModal";
import useSeason from "../../hooks/useSeason";
import { getSeasonSummary } from "../../services/orderService";
import { useDataPageColors } from "../../constants/dataPage.constants";

// Data lama bisa punya beberapa season isActive; yang dipakai aplikasi = isActive pertama (terbaru).
const SeasonActions = ({ season, seasons, selectedSeasonId, onSelectSeason, onChanged }) => {
  const C = useDataPageColors();
  const { update, deactivateOthers, remove, loading, error } = useSeason();
  const [dialog, setDialog] = useState(null); // { type: "activate" | "delete" | "info", message }
  const [checking, setChecking] = useState(false);
  const current = seasons.find((s) => s.isActive);
  const isCurrent = current?.id === season.id;

  const handleActivate = async () => {
    // Aktifkan dulu baru nonaktifkan yang lain, supaya tidak pernah kosong season aktif
    if (!(await update(season.id, { isActive: true }))) return;
    if (!(await deactivateOthers(season.id))) return;
    setDialog(null);
    await onChanged?.();
    onSelectSeason(season.id);
  };

  const askDelete = async () => {
    setChecking(true);
    try {
      const { data } = await getSeasonSummary(season.id);
      setDialog(
        data.totalOrder > 0
          ? { type: "info", message: `Season ${season.name} masih punya ${data.totalOrder} order, jadi tidak bisa dihapus.` }
          : { type: "delete", message: `Season ${season.name} kosong. Hapus permanen?` },
      );
    } catch (err) {
      setDialog({ type: "info", message: err.message });
    } finally {
      setChecking(false);
    }
  };

  const handleDelete = async () => {
    if (!(await remove(season.id))) return;
    setDialog(null);
    if (selectedSeasonId === season.id && current) onSelectSeason(current.id);
    await onChanged?.();
  };

  const buttonS = {
    background: "transparent",
    border: "none",
    padding: "6px 4px",
    display: "flex",
    alignItems: "center",
  };
  const isInfo = dialog?.type === "info";

  return (
    <>
      <button
        type="button"
        title={isCurrent ? "Season aktif" : "Jadikan season aktif"}
        aria-label={isCurrent ? `Season aktif ${season.name}` : `Aktifkan season ${season.name}`}
        disabled={isCurrent}
        onClick={() => setDialog({ type: "activate", message: `Jadikan ${season.name} season aktif? Season lain dinonaktifkan.` })}
        style={{ ...buttonS, color: isCurrent ? C.cyan : C.muted, cursor: isCurrent ? "default" : "pointer" }}
      >
        {isCurrent ? <CircleCheck size={14} /> : <Circle size={14} />}
      </button>
      <button
        type="button"
        title={isCurrent ? "Aktifkan season lain dulu sebelum menghapus" : "Hapus season"}
        aria-label={`Hapus season ${season.name}`}
        disabled={isCurrent || checking}
        onClick={askDelete}
        style={{ ...buttonS, color: C.magenta, opacity: isCurrent || checking ? 0.35 : 1, cursor: isCurrent ? "not-allowed" : "pointer" }}
      >
        <Trash2 size={13} />
      </button>
      {dialog && createPortal(
        // Tahan klik di modal agar tidak dianggap menahan menu sidebar (mode atur urutan)
        <div onPointerDown={(e) => e.stopPropagation()}>
          <ConfirmModal
            open
            title={dialog.type === "activate" ? "AKTIFKAN SEASON" : "HAPUS SEASON"}
            message={error && !isInfo ? `${dialog.message}\n\n⚠ ${error}` : dialog.message}
            variant={dialog.type === "delete" ? "danger" : "info"}
            confirmText={isInfo ? "TUTUP" : dialog.type === "delete" ? "HAPUS" : "AKTIFKAN"}
            hideCancel={isInfo}
            loading={loading}
            onCancel={() => setDialog(null)}
            onConfirm={isInfo ? () => setDialog(null) : dialog.type === "delete" ? handleDelete : handleActivate}
          />
        </div>,
        document.body,
      )}
    </>
  );
};

export default SeasonActions;
