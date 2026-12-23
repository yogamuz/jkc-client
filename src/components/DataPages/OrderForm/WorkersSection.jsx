import WorkerFormRow from "./WorkerFormRow";
import { useOrderColor } from "../../../constants/dataPage.constants";
import { estimateWorkerSalary } from "./estimateWorkerSalary";
import { formatRupiahInput } from "./orderForm.constants";

// Judul "WORKERS" + tombol tambah + daftar WorkerFormRow.
const WorkersSection = ({
  C,
  inputS,
  labelS,
  TIERS,
  workerOptions,
  rowStyle,
  orderForm,
  rateHistory,
  showCustomSalaryEstimate = false,
}) => {
  const colorOf = useOrderColor();
  const {
    form,
    openBonus,
    setOpenBonus,
    setWorkerName,
    setCustomSalary,
    setRankBreakdown,
    setBonusBreakdown,
    addWorker,
    removeWorker,
  } = orderForm;

  const showEstimate = form.workers.some((worker) =>
    Object.values(worker.rankBreakdown).some((stars) => stars > 0)
    || (showCustomSalaryEstimate && worker.customSalary !== ""),
  );
  const salaryEstimate = showEstimate ? estimateWorkerSalary(rateHistory, form) : null;

  return (
    <div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: "0.5rem",
        }}
      >
        <span style={{ ...labelS, marginBottom: 0 }}>WORKERS</span>
        <button
          onClick={addWorker}
          style={{
            background: "transparent",
            border: `1px solid ${C.cyan}`,
            color: C.cyan,
            padding: "3px 10px",
            fontSize: "0.62rem",
            fontWeight: 900,
            letterSpacing: "1.5px",
            cursor: "pointer",
            fontFamily: "'Courier New', monospace",
          }}
        >
          + TAMBAH WORKER
        </button>
      </div>
      {form.workers.map((w, i) => (
        <WorkerFormRow
          key={i}
          C={C}
          inputS={inputS}
          labelS={labelS}
          w={w}
          i={i}
          TIERS={TIERS}
          workerOptions={workerOptions}
          rowStyle={rowStyle}
          openBonus={openBonus}
          setOpenBonus={setOpenBonus}
          setWorkerName={setWorkerName}
          setCustomSalary={setCustomSalary}
          setRankBreakdown={setRankBreakdown}
          setBonusBreakdown={setBonusBreakdown}
          removeWorker={removeWorker}
        />
      ))}
      {showEstimate && (
        <div
          style={{
            marginTop: "0.75rem",
            color: C.muted,
            fontFamily: inputS.fontFamily,
            fontSize: "0.58rem",
            fontWeight: 900,
            letterSpacing: "0.75px",
          }}
        >
          ESTIMASI FEE:{" "}
          <output style={{ color: salaryEstimate === null ? undefined : colorOf("GAJI") }}>
            {salaryEstimate === null
              ? "RATE BELUM TERSEDIA"
              : `RP ${formatRupiahInput(salaryEstimate)}`}
          </output>
        </div>
      )}
    </div>
  );
};

export default WorkersSection;
