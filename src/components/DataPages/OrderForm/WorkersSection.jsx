import WorkerFormRow from "./WorkerFormRow";

// Judul "WORKERS" + tombol tambah + daftar WorkerFormRow.
const WorkersSection = ({
  C,
  inputS,
  labelS,
  TIERS,
  workerOptions,
  rowStyle,
  orderForm,
}) => {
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
    </div>
  );
};

export default WorkersSection;
