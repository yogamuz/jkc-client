import { Skeleton } from "../components/ui/Skeleton";
import { useState, useEffect } from "react";
import { KeyRound, Plus, User } from "lucide-react";
import CircuitBg from "../components/ui/CircuitBg";
import CornerGlow from "../components/ui/CornerGlow";
import AdminsTable from "../components/DataPages/AdminsTable.jsx";
import { getWorkerRegistry } from "../services/workerRegistryService";
import { getUsers, createUser } from "../services/authService";
import { useWorkersColors, glow } from "../components/DataPages/workers.utils";
import { useTheme } from "../context/ThemeContext";

const AdminsPage = () => {
  const C = useWorkersColors();
  const { theme } = useTheme();

  const inputStyle = {
    padding: "0.6rem 0.875rem 0.6rem 32px",
    background: C.trackBg,
    border: `1px solid ${C.border}`,
    color: C.text,
    fontFamily: "'Courier New', monospace",
    fontSize: "0.78rem",
    outline: "none",
    letterSpacing: "1px",
    width: "100%",
    boxSizing: "border-box",
  };
  const fieldIcon = { position: "absolute", left: "11px", top: "50%", transform: "translateY(-50%)", color: C.muted, pointerEvents: "none" };

  const [admins, setAdmins] = useState([]);
  const [accountsReady, setAccountsReady] = useState(false);
  const [workersReady, setWorkersReady] = useState(false);
  const [error, setError] = useState(null);
  const [workers, setWorkers] = useState([]);

  // Create admin form
  const [newUsername, setNewUsername] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [createLoading, setCreateLoading] = useState(false);
  const [createError, setCreateError] = useState("");
  const [createSuccess, setCreateSuccess] = useState("");

  const fetchAdmins = async () => {
    setError(null);
    try {
      const data = await getUsers();
      setAdmins(data.users.filter((u) => u.role !== "owner"));
    } catch (err) {
      setError(err.message);
    } finally {
      setAccountsReady(true);
    }
  };

  useEffect(() => {
    fetchAdmins();
    getWorkerRegistry()
      .then(({ data }) => setWorkers(data))
      .catch((err) => setError(err.message))
      .finally(() => setWorkersReady(true));
  }, []);

  const handleCreate = async () => {
    if (createLoading) return;
    setCreateError("");
    setCreateSuccess("");
    if (!newUsername || !newPassword)
      return setCreateError("Semua field wajib diisi.");
    if (newPassword.length < 12)
      return setCreateError("Password minimal 12 karakter.");
    setCreateLoading(true);
    try {
      await createUser({ username: newUsername, password: newPassword });
      setCreateSuccess(`Akun "${newUsername}" berhasil dibuat.`);
      setNewUsername("");
      setNewPassword("");
      fetchAdmins();
    } catch (err) {
      setCreateError(err.message);
    } finally {
      setCreateLoading(false);
    }
  };


  return (
    <div
      style={{
        padding: "clamp(1rem, 4vw, 2.5rem)",
        background: C.bg,
        minHeight: "100vh",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <CircuitBg />
      <CornerGlow />

      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-between",
          marginBottom: "1.75rem",
          flexWrap: "wrap",
          gap: "1rem",
          position: "relative",
          zIndex: 1,
        }}
      >
        <div>
          <div
            style={{
              fontSize: "0.6rem",
              fontWeight: 700,
              letterSpacing: "4px",
              color: C.muted,
              fontFamily: "'Courier New', monospace",
              marginBottom: "4px",
            }}
          >
            ACCOUNT
          </div>
          <h1
            style={{
              fontSize: "clamp(2rem, 8vw, 4rem)",
              fontWeight: 900,
              color: C.yellow,
              margin: 0,
              letterSpacing: "-2px",
              textTransform: "uppercase",
              fontFamily: "'Courier New', monospace",
              lineHeight: 0.9,
              textShadow: glow(theme, `0 0 40px ${C.yellow}60`),
            }}
          >
            Kelola Akun
          </h1>
          <div
            style={{
              width: "40px",
              height: "2px",
              background: C.yellow,
              marginTop: "10px",
              boxShadow: glow(theme, `0 0 10px ${C.yellow}`),
            }}
          />
        </div>
      </div>

      {/* Create Admin form */}
      <div
        style={{
          border: `1px solid ${C.border}`,
          background: C.panel2,
          padding: "1rem 1.25rem",
          marginBottom: "1.25rem",
          position: "relative",
          zIndex: 1,
        }}
      >
        <div
          style={{
            fontSize: "0.58rem",
            fontWeight: 900,
            letterSpacing: "3px",
            color: C.cyan,
            fontFamily: "'Courier New', monospace",
            marginBottom: "0.875rem",
          }}
        >
          BUAT AKUN
        </div>
        <div className="jc-join jc-join-fill" style={{ "--jc-join-border": C.border }}>
          <div className="relative" style={{ width: "220px" }}>
            <User size={14} aria-hidden="true" style={fieldIcon} />
            <input
              type="text"
              aria-label="Username"
              placeholder="Username"
              value={newUsername}
              onChange={(e) => setNewUsername(e.target.value)}
              style={inputStyle}
            />
          </div>
          <div className="relative" style={{ width: "220px" }}>
            <KeyRound size={14} aria-hidden="true" style={fieldIcon} />
            <input
              type="password"
              aria-label="Password"
              aria-describedby="create-account-hint"
              placeholder="Password (min. 12)"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleCreate()}
              style={inputStyle}
            />
          </div>
          <button
            aria-busy={createLoading}
            onClick={handleCreate}
            disabled={createLoading}
            style={{
              background: createLoading ? "transparent" : C.yellow,
              border: `1px solid ${createLoading ? C.muted : C.yellow}`,
              color: createLoading ? C.muted : C.bg,
              padding: "0.6rem 1.25rem",
              fontWeight: 900,
              fontSize: "0.72rem",
              minWidth: "7rem",
              minHeight: "34px",
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              justifyContent: "center",
              letterSpacing: "2px",
              cursor: createLoading ? "not-allowed" : "pointer",
              fontFamily: "'Courier New', monospace",
              boxShadow: createLoading ? "none" : glow(theme, `0 0 14px ${C.yellow}40`),
            }}
          >
            {createLoading ? <Skeleton as="span" w={62} h={10} /> : <><Plus size={13} strokeWidth={2.5} aria-hidden="true" /> TAMBAH</>}
          </button>
        </div>
        <p id="create-account-hint" style={{ marginTop: "0.5rem", fontSize: "0.65rem", lineHeight: 1.5, color: C.muted, fontFamily: "'Courier New', monospace" }}>
          Isi username dan password min. 12 karakter, lalu klik Tambah.
        </p>
        {createError && (
          <div
            style={{
              marginTop: "0.5rem",
              fontSize: "0.62rem",
              color: "#ff6b6b",
              fontFamily: "monospace",
              letterSpacing: "1px",
            }}
          >
            ⚠ {createError}
          </div>
        )}
        {createSuccess && (
          <div
            style={{
              marginTop: "0.5rem",
              fontSize: "0.62rem",
              color: C.cyan,
              fontFamily: "monospace",
              letterSpacing: "1px",
            }}
          >
            ✓ {createSuccess}
          </div>
        )}
      </div>

      {error && (
        <div
          style={{
            background: C.magentaBg,
            border: `1px solid ${C.magenta}`,
            padding: "0.75rem 1.25rem",
            color: C.magenta,
            fontWeight: 900,
            fontSize: "0.85rem",
            marginBottom: "1.25rem",
            fontFamily: "'Courier New', monospace",
            position: "relative",
            zIndex: 1,
          }}
        >
          ⚠ {error}
        </div>
      )}

      <AdminsTable
        admins={admins}
        loading={!accountsReady || !workersReady}
        workers={workers}
        onChanged={fetchAdmins}
      />
    </div>
  );
};

export default AdminsPage;
