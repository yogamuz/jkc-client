import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Copy, Eye, Pencil, Trash2, X } from "lucide-react";
import { getInputS, orderColor, tableAction } from "../../constants/dataPage.constants";
import { useTheme } from "../../context/ThemeContext";
import { deleteWorkerPayout, getWorkerPayout, getWorkerPayoutQris, saveWorkerPayout } from "../../services/workerPayoutService";
import ConfirmModal from "../ui/ConfirmModal";
import MatchSelect from "../ui/MatchSelect";
import { useWorkersColors } from "./workers.utils";

const methods = ["SeaBank", "BCA", "QRIS", "ShopeePay", "DANA"];
const emptyPayment = { method: "", accountNumber: "", accountName: "" };
const qrisExtension = /\.(png|jpe?g|webp)$/i;
const qrisDialogStyle = {
  position: "fixed", inset: 0, width: "100%", height: "100%", maxWidth: "none", maxHeight: "none",
  margin: 0, padding: 0, border: 0, background: "transparent", boxSizing: "border-box",
};
const qrisBackdropStyle = {
  display: "grid", placeItems: "center", width: "100%", height: "100%", boxSizing: "border-box",
  padding: "16px",
};

const WorkerPayoutForm = ({ workerName }) => {
  const C = useWorkersColors();
  const { theme } = useTheme();
  const [savedPayment, setSavedPayment] = useState(undefined);
  const [payment, setPayment] = useState(emptyPayment);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [showQris, setShowQris] = useState(false);
  const [selectedQris, setSelectedQris] = useState(null);
  const [qrisUrl, setQrisUrl] = useState("");
  const [qrisError, setQrisError] = useState("");
  const dialog = useRef(null);
  const qrisInput = useRef(null);
  const hasQris = savedPayment?.method === "QRIS";
  const canEdit = editing || savedPayment === null;
  const methodSaved = Boolean(savedPayment && payment.method === savedPayment.method);
  const numberSaved = methodSaved && payment.accountNumber === savedPayment.accountNumber;
  const nameSaved = methodSaved && payment.accountName === savedPayment.accountName;
  const accountLabel = payment.method === "SeaBank" || payment.method === "BCA" ? "Nomor rekening" : "Nomor HP";
  const inputStyle = {
    ...getInputS(C), height: "34px", boxSizing: "border-box", background: C.trackBg,
    padding: "4px 6px", fontSize: "0.75rem", colorScheme: theme,
  };
  const buttonStyle = { ...tableAction(C), height: "34px", fontSize: "0.75rem" };
  const savedStyle = { color: C.cyan, borderColor: C.cyan };
  const savedNameStyle = { color: C.green, borderColor: C.green };
  const fieldActionClass = "absolute inset-y-0 right-1 flex w-7 items-center justify-center disabled:opacity-50";

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(""), 1000);
    return () => clearTimeout(timer);
  }, [message]);

  useEffect(() => {
    const controller = new AbortController();
    getWorkerPayout(workerName, controller.signal)
      .then(({ payment }) => {
        if (controller.signal.aborted) return;
        setSavedPayment(payment);
        setPayment({ ...emptyPayment, ...payment });
      })
      .catch((err) => { if (!controller.signal.aborted) setError(err.message); });
    return () => controller.abort();
  }, [workerName]);

  useEffect(() => {
    if (!showQris) return;
    const controller = new AbortController();
    let url;
    const imageRequest = showQris === true ? getWorkerPayoutQris(workerName, controller.signal) : Promise.resolve(showQris);
    imageRequest
      .then((image) => {
        if (controller.signal.aborted) return;
        url = URL.createObjectURL(image);
        setQrisUrl(url);
      })
      .catch((err) => { if (!controller.signal.aborted) setQrisError(err.message); });
    return () => {
      controller.abort();
      if (url) URL.revokeObjectURL(url);
    };
  }, [showQris, workerName]);

  const openQris = (source) => {
    setQrisUrl("");
    setQrisError("");
    setShowQris(source);
    dialog.current.showModal();
  };

  const handleQrisSelection = (event) => {
    const file = event.currentTarget.files[0];
    if (!file) return;
    const invalidExtension = !qrisExtension.test(file.name);
    if (invalidExtension || file.size > 2 * 1024 * 1024) {
      event.currentTarget.value = "";
      setSelectedQris(null);
      setError(invalidExtension ? "Gunakan file QRIS PNG, JPG, JPEG, atau WebP." : "Ukuran gambar QRIS maksimal 2 MB.");
      return;
    }
    setSelectedQris(file);
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!canEdit || saving || deleting || confirmDelete) return;
    const body = new FormData(event.currentTarget);
    if (payment.method === "QRIS" && !hasQris && !selectedQris) {
      setError("Unggah gambar QRIS terlebih dahulu.");
      return;
    }
    if (!selectedQris) body.delete("qris");
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const { payment } = await saveWorkerPayout(workerName, body);
      setSavedPayment(payment);
      setPayment({ ...emptyPayment, ...payment });
      setEditing(false);
      setSelectedQris(null);
      setMessage("Metode pembayaran disimpan.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (deleting) return;
    setDeleting(true);
    setError("");
    setMessage("");
    try {
      await deleteWorkerPayout(workerName);
      setSavedPayment(null);
      setPayment(emptyPayment);
      setSelectedQris(null);
      setEditing(false);
      setMessage("Metode pembayaran dihapus.");
    } catch (err) {
      setError(err.message);
    } finally {
      setConfirmDelete(false);
      setDeleting(false);
    }
  };

  const handleCopyNumber = async () => {
    setError("");
    setMessage("");
    try {
      await navigator.clipboard.writeText(savedPayment.accountNumber);
      setMessage(`${accountLabel} disalin.`);
    } catch {
      setError(`Gagal menyalin ${accountLabel.toLowerCase()}.`);
    }
  };

  return (
    <section aria-label="Metode pembayaran worker" style={{ color: C.text }}>
      {savedPayment === undefined ? (!error && <p role="status" className="text-xs">Memuat metode pembayaran…</p>) : (
        <form onSubmit={handleSubmit}>
          <fieldset disabled={saving || confirmDelete} className="jc-join jc-detail-controls min-w-0"
            style={{ "--jc-join-border": C.border, "--jc-join-bg": C.bg }}>
            <input type="hidden" name="method" value={payment.method} />
            <MatchSelect C={C} id="worker-payout-method" label="Metode pembayaran worker" disabled={!canEdit}
              value={methods.indexOf(payment.method)} max={methods.length - 1}
              onChange={(index) => { setPayment({ ...payment, method: methods[index] }); setSelectedQris(null); setMessage(""); }}
              format={(index) => methods[index]?.toUpperCase() ?? "PEMBAYARAN"}
              colorOf={(index) => orderColor(methods[index], theme)}
              style={{ width: "112px", height: "34px", opacity: 1, color: orderColor(payment.method, theme) ?? C.muted, ...(methodSaved && { border: `1px solid ${orderColor(payment.method, theme) ?? C.cyan}` }) }} />
            {canEdit && payment.method === "QRIS" && (
              <>
                <input ref={qrisInput} hidden name="qris" type="file" accept=".png,.jpg,.jpeg,.webp" onChange={handleQrisSelection} />
                <button type="button" style={buttonStyle} title="Gambar QRIS, maks. 2 MB" onClick={() => qrisInput.current.click()}>UPLOAD QRIS</button>
                {selectedQris && (
                  <div className="flex min-w-0 max-w-full items-center gap-1">
                    <span title={selectedQris.name} className="max-w-40 truncate text-xs">{selectedQris.name}</span>
                    <button type="button" aria-label="Lihat pratinjau file QRIS" title="Lihat pratinjau file QRIS"
                      className="grid size-7 shrink-0 place-items-center" style={{ color: C.cyan }} onClick={() => openQris(selectedQris)}>
                      <Eye size={15} aria-hidden="true" />
                    </button>
                  </div>
                )}
              </>
            )}
            {payment.method && payment.method !== "QRIS" && (
              <>
                <div className="relative w-40 max-w-full min-w-0">
                  <input name="accountNumber" inputMode="numeric" pattern="[0-9]{5,32}" required
                    aria-label={accountLabel} placeholder={accountLabel.toUpperCase()} value={payment.accountNumber}
                    readOnly={!canEdit} style={{ ...inputStyle, paddingRight: "32px", ...(numberSaved && savedStyle) }}
                    onChange={(event) => setPayment({ ...payment, accountNumber: event.target.value })} />
                  <button type="button" aria-label={`Salin ${accountLabel.toLowerCase()}`} disabled={!numberSaved}
                    title={`Salin ${accountLabel.toLowerCase()}`} className={fieldActionClass} style={{ color: C.cyan }} onClick={handleCopyNumber}>
                    <Copy size={14} aria-hidden="true" />
                  </button>
                </div>
                <div className="relative w-40 max-w-full min-w-0">
                  <input name="accountName" required maxLength={100} aria-label="Nama pemilik" placeholder="NAMA PEMILIK"
                    value={payment.accountName} readOnly={!canEdit}
                    style={{ ...inputStyle, ...(!canEdit && { paddingRight: "32px" }), ...(nameSaved && savedNameStyle) }}
                    onChange={(event) => setPayment({ ...payment, accountName: event.target.value })} />
                  {!canEdit && (
                    <button type="button" aria-label="Edit metode pembayaran" title="Edit metode pembayaran"
                      className={fieldActionClass} style={{ color: C.green }} onClick={() => setEditing(true)}>
                      <Pencil size={14} aria-hidden="true" />
                    </button>
                  )}
                </div>
              </>
            )}
            {canEdit && payment.method && <button type="submit" style={buttonStyle}>{saving ? "MENYIMPAN…" : "SIMPAN"}</button>}
            {hasQris && !canEdit && (
              <button type="button" aria-label="Edit metode pembayaran" title="Edit metode pembayaran"
                style={buttonStyle} onClick={() => setEditing(true)}>
                <Pencil size={14} aria-hidden="true" />
              </button>
            )}
            {hasQris && (
              <button type="button" aria-label="Lihat QRIS" title="Lihat QRIS"
                className="grid place-items-center" style={{ ...buttonStyle, width: "34px", padding: 0 }} onClick={() => openQris(true)}>
                <Eye size={15} aria-hidden="true" />
              </button>
            )}
            {savedPayment && (
              <button type="button" aria-label="Hapus metode pembayaran" title="Hapus metode pembayaran"
                className="grid place-items-center" style={{ ...buttonStyle, color: C.magenta, borderColor: C.magenta, width: "34px", padding: 0 }}
                onClick={() => setConfirmDelete(true)}>
                <Trash2 size={15} aria-hidden="true" />
              </button>
            )}
          </fieldset>
          {message && <p role="status" className="mt-2 text-xs" style={{ color: C.green }}>{message}</p>}
        </form>
      )}
      {error && <p role="alert" className="mt-2 text-xs" style={{ color: C.magenta }}>{error}</p>}
      {confirmDelete && createPortal(
        <ConfirmModal open title="HAPUS METODE PEMBAYARAN" message="Hapus metode pembayaran aktif worker ini?"
          confirmText="HAPUS" loading={deleting} onConfirm={handleDelete}
          onCancel={() => { if (!deleting) setConfirmDelete(false); }} />,
        document.body,
      )}
      <dialog ref={dialog} aria-label="Pratinjau QRIS" className="qris-preview-dialog" onClose={() => setShowQris(false)} style={qrisDialogStyle}>
        <div style={qrisBackdropStyle}
          onClick={(event) => { if (event.target === event.currentTarget) dialog.current.close(); }}>
          <div style={{ position: "relative", width: "min(100%, 420px)", minHeight: "56px", padding: "36px 12px 12px", boxSizing: "border-box", background: C.bg, color: C.text }}>
            <button type="button" aria-label="Tutup pratinjau QRIS" onClick={() => dialog.current.close()}
              style={{ position: "absolute", top: "4px", right: "4px", display: "grid", placeItems: "center", width: "28px", height: "28px", background: C.bg, color: C.cyan, border: `1px solid ${C.border}`, borderRadius: "50%", cursor: "pointer" }}>
              <X size={14} aria-hidden="true" />
            </button>
            {qrisUrl ? (
              <img src={qrisUrl} alt="Kode QRIS untuk pembayaran worker"
                style={{ display: "block", width: "100%", maxHeight: "min(72vh, 72dvh)", objectFit: "contain" }}
                onError={() => {
                  setQrisUrl("");
                  setQrisError("Gambar QRIS tidak dapat dibuka.");
                  if (showQris !== true && qrisInput.current) {
                    qrisInput.current.value = "";
                    setSelectedQris(null);
                  }
                }} />
            ) : qrisError ? <p role="alert">{qrisError}</p> : <p role="status">Memuat QRIS…</p>}
          </div>
        </div>
      </dialog>
    </section>
  );
};

export default WorkerPayoutForm;
