import { Trash2 } from "lucide-react";
import WorkerNameInput from "../WorkerNameInput";
import { useOrderColor } from "../../../constants/dataPage.constants";
import TierStarInput from "./TierStarInput";
import { formatRupiahInput, toRawDigits } from "./orderForm.constants";

// Satu kartu worker: nama, custom gaji, tombol hapus, dan input per tier.
const WorkerFormRow = ({
  C,
  inputS,
  labelS,
  w,
  i,
  TIERS,
  workerOptions,
  rowStyle,
  openBonus,
  setOpenBonus,
  setWorkerName,
  setCustomSalary,
  setRankBreakdown,
  setBonusBreakdown,
  removeWorker,
}) => {
  const colorOf = useOrderColor();
  return (
  <div
    style={{
      border: `1px solid ${C.border}`,
      padding: "0.75rem",
      marginBottom: "0.5rem",
      background: C.subtleBg,
      ...rowStyle,
    }}
  >
    <div
      style={{
        display: "flex",
        alignItems: "flex-end",
        gap: "0.5rem",
        marginBottom: "0.5rem",
        flexWrap: "wrap",
      }}
    >
      <div>
        <label style={{ ...labelS, marginBottom: "3px" }}>NAMA WORKER</label>
        <WorkerNameInput
          value={w.name}
          onChange={(val) => setWorkerName(i, val)}
          options={workerOptions}
        />
      </div>
      <div>
        <label style={{ ...labelS, marginBottom: "3px" }}>
          CUSTOM GAJI (OPSIONAL)
        </label>
        <input
          type="text"
          inputMode="numeric"
          style={{ ...inputS, width: "160px", color: (w.customSalary !== "" && colorOf("GAJI")) || C.text }}
          placeholder="150.000"
          value={formatRupiahInput(w.customSalary)}
          onChange={(e) => setCustomSalary(i, toRawDigits(e.target.value))}
        />
      </div>
      <div
        style={{
          alignSelf: "stretch",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <label
          style={{
            ...labelS,
            marginBottom: "3px",
            visibility: "hidden",
          }}
        >
          X
        </label>
        <button
          type="button"
          onClick={() => removeWorker(i)}
          title="Hapus worker"
          aria-label="Hapus worker"
          style={{
            ...inputS,
            width: "38px",
            flex: "1 0 38px",
            padding: 0,
            display: "grid",
            placeItems: "center",
            cursor: "pointer",
            color: C.magenta,
            border: `1px solid ${C.magenta}`,
            background: "transparent",
          }}
        >
          <Trash2 size={15} aria-hidden="true" />
        </button>
      </div>
    </div>
    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
      {TIERS.map((tier) => (
        <TierStarInput
          key={tier}
          C={C}
          inputS={inputS}
          tier={tier}
          w={w}
          i={i}
          openBonus={openBonus}
          setOpenBonus={setOpenBonus}
          setRankBreakdown={setRankBreakdown}
          setBonusBreakdown={setBonusBreakdown}
        />
      ))}
    </div>
  </div>
  );
};

export default WorkerFormRow;
