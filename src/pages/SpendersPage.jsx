import { useState, useEffect, useCallback } from "react";
import CircuitBg from "../components/ui/CircuitBg";
import CornerGlow from "../components/ui/CornerGlow";
import ConfirmModal from "../components/ui/ConfirmModal";
import { useWorkersColors } from "../components/DataPages/workers.utils";
import { useTheme } from "../context/ThemeContext";
import {
  getSpenders,
  createSpender,
  deleteSpender,
} from "../services/siteService";
import SpenderCard from "../components/Spenders/SpenderCard";
import SpenderSkeleton from "../components/Spenders/SpenderSkeleton";
import SpendersHeader from "../components/Spenders/SpendersHeader";
import SpenderAddPanel from "../components/Spenders/SpenderAddPanel";
import SpenderPagination from "../components/Spenders/SpenderPagination";
import {
  mono,
  PAGE_SIZES,
  GRID,
  GRID_CSS,
  DEFAULT_SOCIALS,
} from "../components/Spenders/spenders.utils";

const SpendersPage = () => {
  const C = useWorkersColors();
  const { theme } = useTheme();

  const [list, setList] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");
  const [flash, setFlash] = useState("");
  const [confirm, setConfirm] = useState(null);
  const [confirming, setConfirming] = useState(false);
  const [perPage, setPerPage] = useState(PAGE_SIZES[0]);
  const [page, setPage] = useState(1);

  const fetchAll = useCallback(async () => {
    try {
      const result = await getSpenders(true);
      setList(result.data);
      setSuggestions(result.suggestions);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  useEffect(() => {
    if (!flash) return;
    const t = setTimeout(() => setFlash(""), 3000);
    return () => clearTimeout(t);
  }, [flash]);

  const add = async (n) => {
    const value = (n ?? name).trim();
    if (!value) return;
    setAdding(true);
    setError("");
    try {
      await createSpender({ name: value, socials: DEFAULT_SOCIALS });
      setFlash(`"${value}" ditambahkan.`);
      setName("");
      fetchAll();
    } catch (err) {
      setError(err.message);
    } finally {
      setAdding(false);
    }
  };

  const handleConfirm = async () => {
    setConfirming(true);
    try {
      await deleteSpender(confirm.id);
      setFlash(`${confirm.name} dihapus.`);
      setConfirm(null);
      fetchAll();
    } catch (err) {
      setError(err.message);
      setConfirm(null);
    } finally {
      setConfirming(false);
    }
  };

  const totalPages = Math.max(1, Math.ceil(list.length / perPage));
  const safePage = Math.min(page, totalPages);
  const pageStart = (safePage - 1) * perPage;
  const pageItems = list.slice(pageStart, pageStart + perPage);

  return (
    <div
      style={{
        padding: "clamp(1rem, 4vw, 2.5rem)",
        background: C.bg,
        minHeight: "100vh",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <style>{GRID_CSS}</style>
      <CircuitBg />
      <CornerGlow />

      <SpendersHeader C={C} theme={theme} />

      <div style={{ position: "relative", zIndex: 1, width: "100%" }}>
        <SpenderAddPanel
          C={C}
          name={name}
          setName={setName}
          adding={adding}
          add={add}
          suggestions={suggestions}
        />

        {error && (
          <div style={{ ...mono, fontSize: "0.72rem", color: "#ff6b6b", marginBottom: 8 }}>
            {error}
          </div>
        )}
        {flash && (
          <div style={{ ...mono, fontSize: "0.72rem", color: C.green, marginBottom: 8 }}>
            {flash}
          </div>
        )}

        {loading ? (
          <div className="jc-spender-grid" style={GRID}>
            {[0, 1, 2, 3].map((n) => (
              <SpenderSkeleton key={n} C={C} />
            ))}
          </div>
        ) : list.length === 0 ? (
          <div style={{ ...mono, color: C.muted, fontSize: "0.8rem" }}>
            Belum ada spender. Tambahkan nama customer di atas.
          </div>
        ) : (
          <>
            <div className="jc-spender-grid" style={GRID}>
              {pageItems.map((s, i) => (
                <SpenderCard
                  key={`${s.id}-${s.updatedAt}`}
                  s={s}
                  rank={pageStart + i + 1}
                  C={C}
                  onSaved={(msg) => {
                    setError("");
                    setFlash(msg);
                    fetchAll();
                  }}
                  onError={setError}
                  onDelete={setConfirm}
                />
              ))}
            </div>

            <SpenderPagination
              C={C}
              perPage={perPage}
              setPerPage={setPerPage}
              setPage={setPage}
              safePage={safePage}
              totalPages={totalPages}
              pageStart={pageStart}
              total={list.length}
            />
          </>
        )}
      </div>

      <ConfirmModal
        open={!!confirm}
        variant="danger"
        title="HAPUS SPENDER"
        message={`Hapus profil "${confirm?.name}"? Order customer tidak ikut terhapus.`}
        confirmText="HAPUS"
        loading={confirming}
        onConfirm={handleConfirm}
        onCancel={() => setConfirm(null)}
      />
    </div>
  );
};

export default SpendersPage;
