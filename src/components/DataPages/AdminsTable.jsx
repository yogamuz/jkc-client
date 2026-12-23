import { useState } from "react";
import { createPortal } from "react-dom";
import { KeyRound, LogOut, Save, Trash2, User } from "lucide-react";
import ColoredChoice from "../ui/ColoredChoice";
import { useDataPageColors, cell, getInputS, tableAction, tableFrame, tableHeader, tableRow } from "../../constants/dataPage.constants";
import { Skeleton, SkeletonRows } from "../ui/Skeleton";
import ConfirmModal from "../ui/ConfirmModal";
import { createUser, deleteUser, resetUserPassword, revokeUserSessions, updateUserAccess } from "../../services/authService";
import TablePagination from "../ui/TablePagination";
import useTablePageSize from "../../hooks/useTablePageSize";

const columns = ["NO", "Akun", "Role", "Status", "Login Terakhir", "Password", "Aksi"];

const StatusPill = ({ color, bg, children }) => (
  <span style={{
    display: "inline-block", padding: "3px 10px", fontSize: "0.62rem", fontWeight: 900,
    letterSpacing: "1px", color, background: bg, border: `1px solid ${color}`, whiteSpace: "nowrap",
  }}>
    {children}
  </span>
);

const AdminsRow = ({ account, worker, index, number, C, onChanged }) => {
  const [admin, setAdmin] = useState(account ? account.role === "admin" : false);
  const [workerAccess, setWorkerAccess] = useState(account ? account.role === "worker" || Boolean(account.workerAccess) : true);
  const [username, setUsername] = useState(account?.username || worker?.name.toLowerCase() || "");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [confirmAction, setConfirmAction] = useState(null);
  const hintId = `password-hint-${worker?.id || account._id}`;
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
    minWidth: "7rem",
    height: "34px",
    boxSizing: "border-box",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "6px",
    whiteSpace: "nowrap",
    letterSpacing: "0.35px",
    opacity: busy ? 0.65 : 1,
  });
  const fieldIcon = { position: "absolute", left: "10px", top: "50%", transform: "translateY(-50%)", color: password ? C.cyan : C.muted, pointerEvents: "none" };
  const hint = { marginTop: "0.35rem", color: C.muted, fontSize: "0.65rem", fontWeight: 500, lineHeight: 1.5 };
  const date = account?.lastLogin && new Date(account.lastLogin).toLocaleString("id-ID", {
    day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
  });

  return (
    <>
      <tr style={tableRow(index, C)}>
        <td style={{ ...cell(false, C), textAlign: "center", verticalAlign: "middle" }}>{number}</td>
        <td style={{ ...cell(true, C), verticalAlign: "middle" }}>
          <div className="flex items-center gap-3">
            {account?.avatar ? (
              <img src={account.avatar} alt="" className="h-8 w-8 shrink-0 rounded-full object-cover" />
            ) : (
              <span aria-hidden="true" className="grid h-8 w-8 shrink-0 place-items-center rounded-full"
                style={{ border: `1px solid ${C.border}`, color: C.muted, fontWeight: 900 }}>
                {(worker?.name || account?.username || "?").charAt(0).toUpperCase()}
              </span>
            )}
            <div className="min-w-0 leading-tight">
              <div style={{ color: C.yellow }}>{worker?.name || account.username}</div>
              <div style={{ color: C.muted, fontSize: "0.7rem", fontWeight: 500, marginTop: "2px" }}>
                {account ? `@${account.username}` : "Belum punya akun login"}
              </div>
            </div>
          </div>
        </td>
        <td style={{ ...cell(false, C), verticalAlign: "middle" }}>
          <div className="flex flex-col items-start gap-2">
            <div className="flex items-center gap-3">
              <ColoredChoice label="Admin" checked={admin} disabled={Boolean(busy) || inactive} color={C.yellow} onChange={(event) => setAdmin(event.target.checked)} />
              <ColoredChoice label="Worker" checked={workerAccess} disabled={Boolean(busy) || inactive || !access.workerId} color={C.cyan} onChange={(event) => setWorkerAccess(event.target.checked)} />
            </div>
            {rolesChanged && <button type="button" disabled={Boolean(busy)} onClick={saveRoles} style={actionStyle()} aria-busy={busy === "role"}>{busy === "role" ? <Skeleton as="span" w={66} h={10} /> : <><Save size={13} aria-hidden="true" /> Simpan Role</>}</button>}
          </div>
        </td>
        <td style={{ ...cell(false, C), verticalAlign: "middle" }}>
          {account ? (
            <StatusPill color={C.cyan} bg={C.cyanBg}>AKTIF</StatusPill>
          ) : inactive ? (
            <StatusPill color={C.magenta} bg={C.magentaBg}>WORKER NONAKTIF</StatusPill>
          ) : (
            <StatusPill color={C.muted} bg="transparent">BELUM AKTIF</StatusPill>
          )}
        </td>
        <td style={{ ...cell(false, C), verticalAlign: "middle" }}>{date || "—"}</td>
        <td style={{ ...cell(false, C), verticalAlign: "middle" }}>
          {(account || !inactive) && (
            <form onSubmit={savePassword} className="jc-join" style={{ "--jc-join-border": C.border, width: "18.5rem" }}>
              {!account && (
                <div className="relative" style={{ flex: "1 0 100%" }}>
                  <User size={13} aria-hidden="true" style={{ ...fieldIcon, color: C.muted }} />
                  <input aria-label={`Username login ${worker.name}`} autoComplete="off" value={username} onChange={(event) => setUsername(event.target.value)}
                    style={{ ...inputStyle, width: "100%", height: "34px", padding: "0 6px 0 30px" }} required minLength={3} />
                </div>
              )}
              <div className="relative" style={{ flex: "1 1 0", minWidth: 0 }}>
                <KeyRound size={13} aria-hidden="true" style={fieldIcon} />
                <input aria-label={`Password baru ${worker?.name || account.username}`} autoComplete="new-password" type="password" value={password}
                  onChange={(event) => setPassword(event.target.value)} placeholder={account ? "Password baru" : "Set password"} aria-describedby={hintId}
                  style={{ ...inputStyle, width: "100%", height: "34px", padding: "0 6px 0 30px" }} required minLength={12} />
              </div>
              <button type="submit" disabled={Boolean(busy)} style={actionStyle()} aria-busy={busy === "password"}>
                {busy === "password" ? <Skeleton as="span" w={66} h={10} /> : <><KeyRound size={13} aria-hidden="true" /> {account ? "Reset Password" : "Set Password"}</>}
              </button>
            </form>
          )}
          {(account || !inactive) && (
            <p id={hintId} style={hint}>{account ? "Isi min. 12 karakter, lalu klik Reset Password." : "Isi min. 12 karakter untuk mengaktifkan akun."}</p>
          )}
          {message && <p role="status" style={{ marginTop: "0.35rem", color: C.cyan, fontSize: "0.7rem" }}>✓ {message}</p>}
          {error && <p role="alert" style={{ marginTop: "0.35rem", color: C.magenta, fontSize: "0.7rem", whiteSpace: "normal" }}>⚠ {error}</p>}
        </td>
        <td style={{ ...cell(false, C), verticalAlign: "middle" }}>
          {account ? (
            <>
            <div className="jc-join" style={{ "--jc-join-border": C.border, flexWrap: "nowrap" }}>
              <button type="button" disabled={Boolean(busy)} style={actionStyle(C.yellow)} aria-busy={busy === "logout"} onClick={() => setConfirmAction("logout")}>{busy === "logout" ? <Skeleton as="span" w={66} h={10} /> : <><LogOut size={13} aria-hidden="true" /> Force Logout</>}</button>
              <button type="button" disabled={Boolean(busy)} style={actionStyle(C.magenta)} aria-busy={busy === "delete"} onClick={() => setConfirmAction("delete")}>{busy === "delete" ? <Skeleton as="span" w={66} h={10} /> : <><Trash2 size={13} aria-hidden="true" /> Hapus</>}</button>
            </div>
            <p style={hint}>Logout: keluar dari semua perangkat.</p>
            <p style={{ ...hint, marginTop: 0 }}>Hapus: akun login dihapus.</p>
            </>
          ) : <span style={{ color: C.dim }}>—</span>}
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
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useTablePageSize("jokicalm_accounts_page_size", 10);
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pageStart = (currentPage - 1) * pageSize;
  const pageRows = rows.slice(pageStart, pageStart + pageSize);

  return (
    <div style={tableFrame(C)}>
      <div style={{ overflowX: "auto" }}>
        <table aria-busy={loading} style={{ borderCollapse: "collapse", minWidth: "980px", width: "100%" }}>
          <thead>
            <tr style={{ borderBottom: `1px solid ${C.border}` }}>
              {columns.map((heading) => (
                <th key={heading} scope="col" style={{ ...tableHeader(C), ...(heading === "NO" && { textAlign: "center", width: "3rem" }) }}>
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
            {!loading && pageRows.map(({ worker, account }, index) => (
              <AdminsRow key={`${worker?.id || ""}:${account?._id || ""}`} number={pageStart + index + 1} {...{ worker, account, index, C, onChanged }} />
            ))}
          </tbody>
        </table>
      </div>
      <TablePagination C={C} page={currentPage} totalPages={totalPages} onPageChange={setPage}
        pageSize={pageSize} totalRows={rows.length} rowCount={loading ? 0 : pageRows.length} unit="Akun"
        loading={loading} onPageSizeChange={(size) => { setPage(1); setPageSize(size); }} />
    </div>
  );
};

export default AdminsTable;
