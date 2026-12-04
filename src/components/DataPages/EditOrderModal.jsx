import {
  useDataPageColors,
  getInputS,
  getLabelS,
} from "../../constants/dataPage.constants";
import useOrderForm from "./OrderForm/useOrderForm";
import useWorkerOptions from "./OrderForm/useWorkerOptions";
import OrderModalShell from "./OrderForm/OrderModalShell";
import OrderBasicFields from "./OrderForm/OrderBasicFields";
import OrderFeeFields from "./OrderForm/OrderFeeFields";
import WorkersSection from "./OrderForm/WorkersSection";
import {
  DEFAULT_TIERS,
  getCurrentTime,
  formatRupiahInput,
  toRawDigits,
} from "./OrderForm/orderForm.constants";

// Map / object -> plain object
const toPlainObject = (val) =>
  val ? Object.fromEntries(val instanceof Map ? val : Object.entries(val)) : {};

const EditOrderModal = ({ order, season, onClose, onUpdate, loading, isOwner }) => {
  const C = useDataPageColors();
  const inputS = getInputS(C);
  const labelS = getLabelS(C);

  const TIERS =
    season?.rateHistory?.length > 0
      ? [...season.rateHistory]
          .sort(
            (a, b) => new Date(b.effectiveDate) - new Date(a.effectiveDate),
          )[0]
          .rates.map((r) => r.tier)
      : DEFAULT_TIERS;

  const fee = order.adminInputFee;
  const originalFeeAdminId = fee
    ? fee.accountId || order.createdBy?._id || order.createdBy?.id || order.createdBy || ""
    : null;

  const orderForm = useOrderForm(
    {
      feeAdminId: originalFeeAdminId,
      customerName: order.customerName || "",
      date: order.date ? new Date(order.date).toISOString().split("T")[0] : "",
      time: order.date
        ? (() => {
            const d = new Date(order.date);
            return `${String(d.getHours()).padStart(2, "0")}:${String(
              d.getMinutes(),
            ).padStart(2, "0")}`;
          })()
        : "",
      category: order.category || "JOKI RANK",
      payment: order.payment || "QRIS",
      price: order.price || "",
      status: order.status || "PROCESS",
      keterangan: order.keterangan || "",
      workers:
        order.workers?.length > 0
          ? order.workers.map((w) => ({
              name: w.name,
              rankBreakdown: toPlainObject(w.rankBreakdown),
              bonusBreakdown: toPlainObject(w.bonusBreakdown),
              customSalary: w.customSalary ?? "",
              isPaid: w.isPaid || false,
              paidAt: w.paidAt || null,
            }))
          : [
              {
                name: "",
                rankBreakdown: { ...(order.pendingJob?.rankBreakdown || {}) },
                bonusBreakdown: { ...(order.pendingJob?.bonusBreakdown || {}) },
                customSalary: order.pendingJob?.customSalary ?? "",
                isPaid: false,
                paidAt: null,
              },
            ],
    },
    () => ({
      name: "",
      rankBreakdown: {},
      customSalary: "",
      isPaid: false,
      paidAt: null,
    }),
  );
  const { form, errors, setField, validate } = orderForm;

  const workerOptions = useWorkerOptions(season?.id);

  const handleSubmit = () => {
    if ((isOwner && form.feeAdminId === "") || !validate()) return;

    const rawPrice = String(form.price).replace(/\./g, "");
    const finalTime = form.time || getCurrentTime();

    const namedWorkers = form.workers.filter((w) => w.name.trim());
    const draft = form.workers[0]; // dipakai kalau belum ada nama worker

    onUpdate(order.id, {
      customerName: form.customerName,
      ...(isOwner && form.feeAdminId !== originalFeeAdminId && { feeAdminId: form.feeAdminId }),
      date: `${form.date}T${finalTime}:00+07:00`,
      category: form.category,
      payment: form.payment,
      price: Number(rawPrice),
      status: form.status,
      keterangan: form.keterangan.trim(),
      workers: namedWorkers.map((w) => ({
        name: w.name.toUpperCase(),
        rankBreakdown: w.rankBreakdown,
        bonusBreakdown: w.bonusBreakdown || {},
        customSalary:
          w.customSalary === "" ? undefined : Number(w.customSalary),
        isPaid: w.isPaid,
        paidAt: w.paidAt,
      })),
      pendingJob:
        namedWorkers.length === 0
          ? {
              rankBreakdown: draft?.rankBreakdown || {},
              bonusBreakdown: draft?.bonusBreakdown || {},
              customSalary:
                !draft || draft.customSalary === ""
                  ? undefined
                  : Number(draft.customSalary),
            }
          : undefined,
    });
  };

  return (
    <OrderModalShell
      C={C}
      title={`EDIT ORDER — ${order.customerName}`}
      accent={C.cyan}
      overlayBg="rgba(0,0,0,0.85)"
      zIndex={200}
      maxWidth="660px"
      boxShadow="0 0 60px rgba(0,229,255,0.08)"
      headerBg="rgba(0,229,255,0.04)"
      submitLabel="SIMPAN PERUBAHAN"
      loading={loading}
      submitDisabled={isOwner && form.feeAdminId === ""}
      onClose={onClose}
      onSubmit={handleSubmit}
      footerStart={isOwner && (
        <OrderFeeFields C={C} inputS={inputS} value={form.feeAdminId}
          onChange={(value) => setField("feeAdminId", value)} paid={Boolean(fee?.paidAt)} />
      )}
    >
      <OrderBasicFields
        C={C}
        inputS={inputS}
        labelS={labelS}
        form={form}
        setField={setField}
        errors={errors}
        time={form.time}
        onTimeChange={(e) => setField("time", e.target.value)}
        statusOptions={["PROCESS", "DONE", "PENDING"]}
        priceValue={form.price === "" ? "" : formatRupiahInput(form.price)}
        onPriceChange={(e) => setField("price", toRawDigits(e.target.value))}
      />
      <WorkersSection
        C={C}
        inputS={inputS}
        labelS={labelS}
        TIERS={TIERS}
        workerOptions={workerOptions}
        orderForm={orderForm}
      />
    </OrderModalShell>
  );
};

export default EditOrderModal;
