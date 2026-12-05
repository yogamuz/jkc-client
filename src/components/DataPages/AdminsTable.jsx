import { useState } from "react";
import { createPortal } from "react-dom";
import ColoredChoice from "../ui/ColoredChoice";
import { useDataPageColors, cell, getInputS, tableAction, tableFrame, tableHeader, tableRow } from "../../constants/dataPage.constants";
import { Skeleton, SkeletonRows } from "../ui/Skeleton";
import ConfirmModal from "../ui/ConfirmModal";
import { createUser, deleteUser, resetUserPassword, revokeUserSessions, updateUserAccess } from "../../services/authService";

const columns = ["#", "Nama / Username", "Role", "Login Terakhir", "Status", "Password", "Logout Akun", "Hapus Akun"];

const AdminsRow = ({ account, worker, index, C, onChanged }) => {
  const [admin, setAdmin] = useState(account ? account.role === "admin" : false);
  const [workerAccess, setWorkerAccess] = useState(account ? account.role === "worker" || Boolean(account.workerAccess) : true);
  const [username, setUsername] = useState(account?.username || worker?.name.toLowerCase() || "");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [confirmAction, setConfirmAction] = useState(null);
  const inactive = worker?.isActive === false;
  const rolesChanged = account && (
    admin !== (account.role === "admin") ||
    workerAccess !== (account.role === "worker" || Boolean(account.workerAccess))
  );

  const run = async (key, action, success, refresh = true) => {
    setBusy(key);
    setError("");
    setMessage("");
    try {
      await action();
      setPassword("");
      setMessage(success);
      if (refresh) await onChanged();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(null);
    }
  };

  const access = {
    role: admin ? "admin" : "worker",
    workerAccess,
    workerId: worker?.id || account?.workerId,
  };

  const saveRoles = () => {
    if (!admin && !workerAccess) return setError("Pilih minimal satu role.");
    run("role", () => updateUserAccess(account._id, access), "Role tersimpan.");
  };

  const savePassword = (event) => {
    event.preventDefault();
    if (!account && !admin && !workerAccess) return setError("Pilih minimal satu role.");
    if (account) {
      run("password", () => resetUserPassword(account._id, password), "Password diperbarui.", false);
    } else {
      run("password", () => createUser({ username, password, ...access }), "Akun diaktifkan.");
    }
  };

  const inputStyle = getInputS(C);
  const actionStyle = (color) => ({
    ...tableAction(C, color),
    width: "7rem",
    height: "34px",
    boxSizing: "border-box",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    whiteSpace: "nowrap",
    letterSpacing: "0.35px",
    opacity: busy ? 0.65 : 1,
  });
  const date = account?.lastLogin && new Date(account.lastLogin).toLocaleString("id-ID", {
    day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
  });

  return (
    <>
      <tr style={tableRow(index, C)}>
        <td style={cell(false, C)}>{index + 1}</td>
        <td style={{ ...cell(true, C), color: C.yellow }}>
          <div className="flex items-center gap-2">
            {account?.avatar && <img src={account.avatar} alt="" className="h-[22px] w-[22px] rounded-full object-cover" />}
            <div>
              <div>{worker?.name || account.username}</div>
              {worker && account && <small style={{ color: C.muted }}>{account.username}</small>}
            </div>
          </div>
        </td>
        <td style={cell(false, C)}>
          <div className="flex flex-wrap items-center gap-3">
            <ColoredChoice label="Admin" checked={admin} disabled={Boolean(busy) || inactive} color={C.yellow} onChange={(event) => setAdmin(event.target.checked)} />
            <ColoredChoice label="Worker" checked={workerAccess} disabled={Boolean(busy) || inactive || !access.workerId} color={C.cyan} onChange={(event) => setWorkerAccess(event.target.checked)} />
            {rolesChanged && <button type="button" disabled={Boolean(busy)} onClick={saveRoles} style={actionStyle()} aria-busy={busy === "role"}>{busy === "role" ? <Skeleton as="span" w={66} h={10} /> : "Simpan Role"}</button>}
          </div>
        </td>
        <td style={cell(false, C)}>{date || "—"}</td>
        <td style={cell(false, C)}>
          <span style={{ color: account ? C.cyan : C.muted }}>
            {account ? "Aktif" : inactive ? "Worker nonaktif" : "Belum aktif"}
          </span>
        </td>
        <td style={cell(false, C)}>
          {(account || !inactive) && (
            <form onSubmit={savePassword} className="flex items-center gap-2">
              {!account && (
                <input aria-label={`Username login ${worker.name}`} autoComplete="off" value={username} onChange={(event) => setUsername(event.target.value)}
                  style={{ ...inputStyle, width: "7rem", height: "34px" }} required minLength={3} />
              )}
              <input aria-label={`Password baru ${worker?.name || account.username}`} autoComplete="new-password" type="password" value={password}
                onChange={(event) => setPassword(event.target.value)} placeholder={account ? "Password baru" : "Set password"}
                style={{ ...inputStyle, width: "8rem", height: "34px" }} required minLength={12} />
              <button type="submit" disabled={Boolean(busy)} style={actionStyle()} aria-busy={busy === "password"}>
                {busy === "password" ? <Skeleton as="span" w={66} h={10} /> : account ? "Reset Password" : "Set Password"}
              </button>
            </form>
          )}
          {message && <p role="status" style={{ marginTop: "0.25rem", color: C.cyan }}>{message}</p>}
          {error && <p role="alert" style={{ marginTop: "0.25rem", color: C.magenta }}>{error}</p>}
        </td>
        <td style={cell(false, C)}>
          {account ? (
            <button type="button" disabled={Boolean(busy)} style={actionStyle(C.yellow)} aria-busy={busy === "logout"} onClick={() => setConfirmAction("logout")}>{busy === "logout" ? <Skeleton as="span" w={66} h={10} /> : "Force Logout"}</button>
          ) : "?"}
        </td>
        <td style={cell(false, C)}>
          {account ? (
            <button type="button" disabled={Boolean(busy)} style={actionStyle(C.magenta)} aria-busy={busy === "delete"} onClick={() => setConfirmAction("delete")}>{busy === "delete" ? <Skeleton as="span" w={66} h={10} /> : "Hapus"}</button>
          ) : "?"}
        </td>
      </tr>
      {confirmAction && createPortal(
        <ConfirmModal
          open
          title={confirmAction === "logout" ? "Force Logout" : "Hapus akun"}
          message={confirmAction === "logout"
            ? `Cabut semua sesi login "${account.username}"?`
            : `Hapus akun "${account.username}"?`}
          confirmText={confirmAction === "logout" ? "LOGOUT" : "HAPUS"}
          onCancel={() => setConfirmAction(null)}
          onConfirm={() => {
            setConfirmAction(null);
            if (confirmAction === "logout") {
              run("logout", () => revokeUserSessions(account._id), "Semua sesi sudah dicabut.", false);
            } else {
              run("delete", () => deleteUser(account._id), "Akun dihapus.");
            }
          }}
        />,
        document.body,
      )}
    </>
  );
};

const AdminsTable = ({ admins, workers, loading, onChanged }) => {
  const C = useDataPageColors();
  const accountsByWorker = new Map(admins.map((account) => [account.workerId, account]));
  const workerIds = new Set(workers.map((worker) => worker.id));
  const rows = [
    ...workers.map((worker) => ({ worker, account: accountsByWorker.get(worker.id) })),
    ...admins.filter((account) => !workerIds.has(account.workerId)).map((account) => ({ account })),
  ];

  return (
    <div style={tableFrame(C)}>
      <div style={{ overflowX: "auto" }}>
        <table aria-busy={loading} style={{ borderCollapse: "collapse", minWidth: "960px", width: "100%" }}>
          <thead>
            <tr style={{ borderBottom: `1px solid ${C.border}` }}>
              {columns.map((heading) => (
                <th key={heading} scope="col" style={tableHeader(C)}>
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading && <SkeletonRows rows={6} cols={columns.length} />}
            {!loading && !rows.length && (
              <tr><td colSpan={columns.length} className="p-8 text-center" style={{ color: C.dim }}>Belum ada akun atau worker.</td></tr>
            )}
            {!loading && rows.map(({ worker, account }, index) => (
              <AdminsRow key={`${worker?.id || ""}:${account?._id || ""}`} {...{ worker, account, index, C, onChanged }} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminsTable;
