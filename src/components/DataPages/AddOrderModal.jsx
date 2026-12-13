import { useState } from "react";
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
import { DEFAULT_TIERS, getCurrentTime } from "./OrderForm/orderForm.constants";

const AddOrderModal = ({ season, onClose, onCreate, loading, isOwner }) => {
  const C = useDataPageColors();
  const inputS = getInputS(C);
  const labelS = getLabelS(C);

  // state tambahan untuk display
  const [priceDisplay, setPriceDisplay] = useState("");
  const [time, setTime] = useState("");
  const workerOptions = useWorkerOptions(season.id);

  const orderForm = useOrderForm(
    {
      feeAdminId: null,
      customerName: "",
      date: (() => {
        const d = new Date();
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      })(),
      category: "JOKI RANK",
      payment: "QRIS",
      price: "",
      status: "PENDING",
      keterangan: "",
      workers: [{ name: "", rankBreakdown: {}, customSalary: "" }],
      extraFields: {},
    },
    () => ({ name: "", rankBreakdown: {}, customSalary: "" }),
  );
  const { form, errors, setField, validate } = orderForm;

  const handlePriceChange = (e) => {
    const raw = e.target.value.replace(/\./g, "");
    if (isNaN(raw)) return;
    setPriceDisplay(Number(raw).toLocaleString("id-ID"));
    setField("price", raw);
  };

  const TIERS =
    season.rateHistory?.length > 0
      ? season.rateHistory[season.rateHistory.length - 1].rates.map(
          (r) => r.tier,
        )
      : DEFAULT_TIERS;

  const handleSubmit = () => {
    if ((isOwner && form.feeAdminId === "") || !validate()) return;

    const finalTime = time || getCurrentTime();

    const namedWorkers = form.workers.filter((w) => w.name.trim());
    const draft = form.workers[0]; // dipakai kalau belum ada nama worker

    onCreate({
      seasonId: season.id,
      customerName: form.customerName,
      ...(isOwner && { feeAdminId: form.feeAdminId }),
      date: `${form.date}T${finalTime}:00+07:00`,
      category: form.category,
      payment: form.payment,
      price: Number(form.price),
      status: form.status,
      keterangan: form.keterangan.trim(),
      workers: namedWorkers.map((w) => ({
        name: w.name,
        rankBreakdown: w.rankBreakdown,
        bonusBreakdown: w.bonusBreakdown || {},
        customSalary:
          w.customSalary === "" ? undefined : Number(w.customSalary),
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
      extraFields: form.extraFields,
    });
  };

  return (
    <OrderModalShell
      C={C}
      title={`TAMBAH ORDER — ${season.name}`}
      accent={C.yellow}
      overlayBg="rgba(0,0,0,0.8)"
      zIndex={100}
      maxWidth="640px"
      boxShadow={`0 0 60px rgba(255,230,0,0.08), 0 0 0 1px ${C.border}`}
      headerBg="rgba(255,230,0,0.04)"
      submitLabel="SIMPAN"
      loading={loading}
      submitDisabled={isOwner && form.feeAdminId === ""}
      onClose={onClose}
      onSubmit={handleSubmit}
      footerStart={isOwner && (
        <OrderFeeFields C={C} inputS={inputS} value={form.feeAdminId}
          onChange={(value) => setField("feeAdminId", value)} />
      )}
    >
      <OrderBasicFields
        C={C}
        inputS={inputS}
        labelS={labelS}
        form={form}
        setField={setField}
        errors={errors}
        customerPlaceholder="Nama customer"
        time={time}
        onTimeChange={(e) => setTime(e.target.value)}
        statusOptions={["PENDING", "PROCESS", "DONE"]}
        priceValue={priceDisplay}
        onPriceChange={handlePriceChange}
      />
      <WorkersSection
        C={C}
        inputS={inputS}
        labelS={labelS}
        TIERS={TIERS}
        workerOptions={workerOptions}
        rowStyle={{ position: "relative" }}
        orderForm={orderForm}
        rateHistory={season.rateHistory}
      />
    </OrderModalShell>
  );
};

export default AddOrderModal;
