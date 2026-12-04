import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import CircuitBg from "../components/ui/CircuitBg";
import CornerGlow from "../components/ui/CornerGlow";
import { SkeletonRows } from "../components/ui/Skeleton";
import { cell, glow, tableAction, tableFrame, tableHeader, tableRow, useDataPageColors } from "../constants/dataPage.constants";
import { useTheme } from "../context/ThemeContext";
import { getUsers } from "../services/authService";
import AccountActivityPage from "./AccountActivityPage";

const listPath = "/admin/admin-payments";

const AdminPaymentsList = () => {
  const C = useDataPageColors();
  const { theme } = useTheme();
  const [admins, setAdmins] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getUsers()
      .then(({ users }) => {
        if (active) setAdmins(users.filter((user) => user.role === "admin").sort((a, b) => a.username.localeCompare(b.username)));
      })
      .catch((err) => { if (active) setError(err.message); });
    return () => { active = false; };
  }, []);

  return (
    <section style={{ position: "relative", overflow: "hidden", background: C.bg, color: C.text, minHeight: "100vh", padding: "clamp(1rem, 4vw, 2.5rem)" }}>
      <CircuitBg />
      <CornerGlow />
      <div className="relative z-[1] flex flex-col gap-6">
        <header>
          <h1 className="font-black uppercase" style={{ fontSize: "clamp(2rem, 8vw, 4rem)", color: C.yellow, lineHeight: 1, letterSpacing: "-2px", textShadow: glow(theme, `0 0 40px ${C.yellow}60`) }}>
            Pembayaran Admin
          </h1>
          <div aria-hidden="true" className="h-0.5 w-10" style={{ background: C.yellow, marginTop: "0.75rem" }} />
        </header>
        {error ? <p role="alert" style={{ color: C.magenta }}>{error}</p> : (
          <div style={tableFrame(C)}>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", minWidth: "300px", borderCollapse: "collapse" }}>
                <thead><tr style={{ borderBottom: `1px solid ${C.border}` }}>
                  <th scope="col" style={tableHeader(C)}>Admin</th>
                  <th scope="col" style={tableHeader(C)}>Role</th>
                  <th scope="col" style={tableHeader(C)}>Pembayaran</th>
                </tr></thead>
                <tbody>
                  {!admins && <SkeletonRows rows={3} cols={3} />}
                  {admins?.length === 0 && (
                    <tr><td colSpan={3} style={cell(false, C)}>Belum ada akun admin.</td></tr>
                  )}
                  {admins?.map((admin, index) => (
                    <tr key={admin._id} style={tableRow(index, C)}>
                      <td style={cell(true, C)}>{admin.username}</td>
                      <td style={cell(false, C)}>{admin.workerAccess ? "Admin + Worker" : "Admin"}</td>
                      <td style={cell(false, C)}>
                        <Link to={`${listPath}/${admin._id}`} style={{ ...tableAction(C), display: "inline-block" }}>
                          Lihat Pembayaran
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

const AdminPaymentsPage = ({ accountId }) => {
  const C = useDataPageColors();
  if (!accountId) return <AdminPaymentsList />;

  const backLink = (
    <Link to={listPath} style={{ ...tableAction(C), alignSelf: "flex-start", display: "inline-flex", alignItems: "center", gap: "0.25rem" }}>
      <ChevronLeft size={14} aria-hidden="true" /> Daftar Admin
    </Link>
  );
  return <AccountActivityPage key={accountId} section="admin" accountId={accountId} backLink={backLink} />;
};

export default AdminPaymentsPage;
