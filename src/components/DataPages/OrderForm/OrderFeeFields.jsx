import { useEffect, useId, useState } from "react";
import ColoredChoice from "../../ui/ColoredChoice";
import { getUsers } from "../../../services/authService";

const OrderFeeFields = ({ C, inputS, value, onChange, paid }) => {
  const [admins, setAdmins] = useState(null);
  const [error, setError] = useState("");
  const name = useId();

  useEffect(() => {
    let active = true;
    getUsers()
      .then(({ users }) => {
        if (!active) return;
        setAdmins(users.filter((user) => user.role === "admin")
          .sort((a, b) => a.username.localeCompare(b.username)));
      })
      .catch((err) => { if (active) setError(err.message); });
    return () => { active = false; };
  }, []);

  const missingAdmin = value && !admins?.some((admin) => admin._id === value);

  return (
    <div style={{ minWidth: 0, fontFamily: inputS.fontFamily, fontSize: "0.68rem", fontWeight: 700, color: C.muted }}>
      <div role="group" aria-label="Fee input ID" className="flex flex-wrap items-center gap-2">
        <span style={{ fontSize: "0.58rem", fontWeight: 900, letterSpacing: "0.75px" }}>FEE INPUT ID</span>
        <ColoredChoice type="radio" name={name} label="Owner" color={C.yellow} size={10}
          checked={value === null} disabled={paid} onChange={() => onChange(null)} />
        <ColoredChoice type="radio" name={name} label="Admin" color={C.cyan} size={10}
          checked={value !== null} disabled={paid || !admins?.length} onChange={() => onChange(admins[0]._id)} />
        {value !== null && (
          <select aria-label="Admin penerima fee" value={value} disabled={paid} onChange={(event) => onChange(event.target.value)}
            style={{ ...inputS, width: "auto", maxWidth: "8rem", padding: "3px 5px", fontSize: "inherit" }}>
            {missingAdmin && <option value={value} disabled>Admin tercatat</option>}
            {admins?.map((admin) => <option key={admin._id} value={admin._id}>{admin.username}</option>)}
          </select>
        )}
        {paid && <small title="Tandai fee sebagai UNPAID sebelum mengubah penerima.">PAID</small>}
      </div>
      {error && <p role="alert" style={{ color: C.magenta, marginTop: "0.25rem" }}>{error}</p>}
    </div>
  );
};

export default OrderFeeFields;
