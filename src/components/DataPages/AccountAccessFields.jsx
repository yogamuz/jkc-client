import { useDataPageColors } from "../../constants/dataPage.constants";
import ColoredChoice from "../ui/ColoredChoice";

const AccountAccessFields = ({ access, onChange, workers, style }) => {
  const C = useDataPageColors();
  const admin = access.role === "admin";
  const worker = access.role === "worker" || access.workerAccess;

  const setRoles = (hasAdmin, hasWorker) => {
    onChange({
      ...access,
      role: hasAdmin ? "admin" : hasWorker ? "worker" : "",
      workerAccess: hasWorker,
    });
  };

  return (
    <>
      <fieldset style={{ ...style, width: "auto", minWidth: 0, margin: 0 }}>
        <legend>Role akun</legend>
        <div className="flex flex-wrap gap-3">
          <ColoredChoice label="Admin" color={C.yellow} checked={admin} onChange={(event) => setRoles(event.target.checked, worker)} />
          <ColoredChoice label="Worker" color={C.cyan} checked={worker} onChange={(event) => setRoles(admin, event.target.checked)} />
        </div>
      </fieldset>
      <select aria-label="Worker terkait" style={style} value={access.workerId}
        onChange={(event) => onChange({ ...access, workerId: event.target.value })}>
        <option value="">Pilih worker</option>
        {workers.map((worker) => <option key={worker.id} value={worker.id}>{worker.name}</option>)}
      </select>
    </>
  );
};

export default AccountAccessFields;
