import { getMe } from "./services/authService";
import { lazy, Suspense, useState, useEffect } from "react";
import SoftAurora from "./components/SoftAurora";
import Sidebar from "./components/ui/Sidebar";
import ThemeToggle from "./components/ui/sidebar/ThemeToggle";
import LanguageToggle from "./components/ui/sidebar/LanguageToggle";
import { useDomTranslation } from "./i18n/language";
import SlidingIndicator from "./components/ui/SlidingIndicator";
import ErrorBoundary from "./components/ErrorBoundary";
import { useSidebarColors } from "./components/ui/sidebar/SidebarTokens";
import { useDataPageColors } from "./constants/dataPage.constants";
import useAuth from "./hooks/useAuth";
import useSeason from "./hooks/useSeason";
import {
  Navigate,
  useLocation,
  useNavigate,
} from "react-router-dom";
import PriceUpdateNotif from "./components/PriceUpdateNotif";
import ShellSkeleton, { PageLoadingSkeleton } from "./components/skeletons/ShellSkeleton";

const LoginPage = lazy(() => import("./pages/LoginPage"));
const DashboardPage = lazy(() => import("./pages/DashboardPage"));
const DataPage = lazy(() => import("./pages/DataPage"));
const WorkersPage = lazy(() => import("./pages/WorkersPage"));
const WorkerProfilePage = lazy(() => import("./pages/WorkerProfilePage"));
const RateConfigPage = lazy(() => import("./pages/RateConfigPage"));
const NewSeasonPage = lazy(() => import("./pages/NewSeasonPage"));
const AnalyticsPage = lazy(() => import("./pages/AnalyticsPage"));
const TrendPage = lazy(() => import("./pages/TrendPage"));
const LinkClicksPage = lazy(() => import("./pages/LinkClicksPage"));
const AdminsPage = lazy(() => import("./pages/AdminsPage"));
const AuditLogPage = lazy(() => import("./pages/AuditLogPage"));
const WorkerRegistryPage = lazy(() => import("./pages/WorkerRegistryPage"));
const SiteSettingsPage = lazy(() => import("./pages/SiteSettingsPage"));
const SpendersPage = lazy(() => import("./pages/SpendersPage"));
const VipPage = lazy(() => import("./pages/VipPage"));
const ScriptKontenPage = lazy(() => import("./pages/ScriptKontenPage"));

// ── Pemetaan nama halaman (state lama) <-> segmen URL ─────
const AccountActivityPage = lazy(() => import("./pages/AccountActivityPage"));

const PAGE_PATH = {
  myWork: "my-work",
  profile: "profile",
  myAdminIds: "my-admin-ids",
  dashboard: "dashboard",
  data: "data",
  newSeason: "new-season",
  workers: "workers",
  analytics: "analytics",
  trends: "trends",
  rates: "rates",
  admins: "admins",
  auditLog: "audit-log",
  workerRegistry: "worker-registry",
  siteSettings: "site-settings",
  spenders: "spenders",
  vip: "vip",
  scriptKonten: "script",
};
const PATH_PAGE = Object.fromEntries(
  Object.entries(PAGE_PATH).map(([page, seg]) => [seg, page]),
);

// Bersihkan cache data keuangan di localStorage saat logout
const clearAppCaches = () => {
  try {
    Object.keys(localStorage)
      .filter(
        (k) =>
          k === "jokicalm_seasons_cache" ||
          k === "jokicalm_dashboard_cache" ||
          k.startsWith("jokicalm_orders_"),
      )
      .forEach((k) => localStorage.removeItem(k));
  } catch {
    // abaikan
  }
};

const MessagePage = ({ label, title }) => (
  <div
    style={{
      padding: "2rem 2.5rem",
      background: "#0D0D0D",
      minHeight: "100vh",
    }}
  >
    <div
      style={{
        fontSize: "0.6rem",
        fontWeight: 700,
        letterSpacing: "3px",
        color: "#555",
        fontFamily: "monospace",
        marginBottom: "4px",
      }}
    >
      {label}
    </div>
    <h1
      style={{
        fontSize: "clamp(2rem, 8vw, 3rem)",
        fontWeight: 900,
        color: "#E8E8E8",
        margin: 0,
        letterSpacing: "-3px",
        textTransform: "uppercase",
        fontFamily: "monospace",
        lineHeight: 0.9,
      }}
    >
      {title}
    </h1>
    <div
      style={{
        width: "48px",
        height: "2px",
        background: "#FFE600",
        marginTop: "10px",
        boxShadow: "0 0 8px #FFE600",
      }}
    />
  </div>
);

const AccessDenied = () => <MessagePage label="// 403" title="Akses Ditolak" />;

const NotFoundInApp = () => <MessagePage label="// 404" title="Not Found" />;


// ── Analytics + Trend dalam satu menu (dibagi dua tab) ─────
const AnalyticsHub = ({ season, seasons, isOwner }) => {
  const C = useDataPageColors();
  const [view, setView] = useState("analytics");

  // admin biasa cuma lihat Analytics (Trend itu owner only)
  if (!isOwner) return <AnalyticsPage season={season} seasons={seasons} isOwner={false} />;

  const tabs = [
    { key: "analytics", label: "ANALYTICS", color: C.cyan },
    { key: "trend", label: "TREND", color: C.yellow },
    { key: "links", label: "LINK", color: C.green },
  ];

  return (
    <div>
      <div
        style={{
          position: "sticky",
          top: "58px",
          zIndex: 20,
          display: "flex",
          gap: "0.5rem",
          alignItems: "center",
          // tinggi disamakan dengan blok logo di Sidebar supaya border bawahnya sejajar
          height: "70px",
          boxSizing: "border-box",
          padding: "0 clamp(1rem, 4vw, 2.5rem)",
          background: C.bg,
          borderBottom: `1px solid ${C.border}`,
        }}
      >
        <div className="jc-join" style={{ "--jc-join-border": C.border }}>
          <SlidingIndicator color={tabs.find((t) => t.key === view).color} />
          {tabs.map((t) => (
            <button
              key={t.key}
              aria-pressed={view === t.key}
              onClick={() => setView(t.key)}
              style={{
                background: "transparent",
                border: `1px solid ${view === t.key ? t.color : C.border}`,
                color: view === t.key ? "#000" : C.muted,
                padding: "6px 18px",
                fontSize: "0.68rem",
                fontWeight: 900,
                letterSpacing: "2px",
                cursor: "pointer",
                fontFamily: "'Courier New', monospace",
              }}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {view === "analytics" ? (
        <AnalyticsPage season={season} seasons={seasons} />
      ) : view === "links" ? (
        <LinkClicksPage />
      ) : (
        <TrendPage season={season} seasons={seasons} />
      )}
    </div>
  );
};

function AdminApp() {
  const { user, setUser, checkSession, logout } = useAuth();
  // Bahasa ID/EN hanya untuk dashboard setelah login (halaman publik & login tetap Indonesia)
  useDomTranslation(Boolean(user));
  const { seasons, fetchAll, loading: seasonsLoading } = useSeason();
  const location = useLocation();
  const navigate = useNavigate();

  // Halaman aktif sekarang diturunkan dari URL (/admin/<halaman>/<seasonId?>)
  const segs = location.pathname
    .replace(/^\/(admin|login)\/?/, "")
    .split("/")
    .filter(Boolean);
  const activePage = segs[0] ? PATH_PAGE[segs[0]] || "__notfound" : "dashboard";
  const urlSeasonId = segs[0] === "data" && segs[1] ? segs[1] : null;

  const [activeSeasonId, setActiveSeasonId] = useState(urlSeasonId);
  const [focusOrder, setFocusOrder] = useState(null);
  const [focusWorker, setFocusWorker] = useState(null);
  const [checking, setChecking] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [priceNotif, setPriceNotif] = useState(null);

  // Hide/show sidebar di desktop (tersimpan di localStorage)
  const [sidebarHidden, setSidebarHidden] = useState(() => {
    try {
      return localStorage.getItem("joki_sidebar_hidden") === "1";
    } catch {
      return false;
    }
  });
  const [isMobile, setIsMobile] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(max-width: 768px)").matches,
  );
  useEffect(() => {
    try {
      localStorage.setItem("joki_sidebar_hidden", sidebarHidden ? "1" : "0");
    } catch {
      // abaikan
    }
  }, [sidebarHidden]);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 768px)");
    const onChange = (e) => setIsMobile(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  const sidebarHiddenDesktop = sidebarHidden && !isMobile;

  const C = useSidebarColors();
  const activeSeason = seasons.find((s) => s.id === activeSeasonId) || null;

  // Nama & signature sama dengan versi state lama, tapi sekarang mengubah URL
  const setActivePage = (page, seasonId = activeSeasonId) => {
    const seg = PAGE_PATH[page] || "dashboard";
    navigate(
      page === "data" && seasonId
        ? `/admin/${seg}/${seasonId}`
        : `/admin/${seg}`,
    );
  };

  const getLatestRateEntry = (season) => {
    if (!season?.rateHistory || season.rateHistory.length === 0) return null;
    const sorted = [...season.rateHistory].sort(
      (a, b) => new Date(b.effectiveDate) - new Date(a.effectiveDate),
    );
    return sorted[0];
  };

  const handleClosePriceNotif = (dontShowAgain) => {
    if (dontShowAgain && priceNotif && activeSeason) {
      localStorage.setItem(
        `jokicalm_price_seen_${activeSeason.id}`,
        String(priceNotif.effectiveDate),
      );
    }
    setPriceNotif(null);
  };
  const handleAvatarUpdate = (avatarUrl) => {
    setUser((prev) => ({ ...prev, avatar: avatarUrl }));
  };
  const handleLogout = async () => {
    clearAppCaches();
    await logout();
  };
  useEffect(() => {
    checkSession().finally(() => setChecking(false));
  }, []);
  const userId = user?.id;
  const workerOnly = user?.role === "worker";
  const role = user?.role;
  useEffect(() => {
    if (!userId || role === "owner") return;
    let request;
    const validateSession = async () => {
      request?.abort();
      const controller = new AbortController();
      request = controller;
      try {
        await getMe(controller.signal);
      } catch (err) {
        if (!controller.signal.aborted && err.status === 401) {
          clearAppCaches();
          setUser(null);
        }
      }
    };

    window.addEventListener("focus", validateSession);
    return () => {
      window.removeEventListener("focus", validateSession);
      request?.abort();
    };
  }, [userId, role, setUser]);
  useEffect(() => {
    if (!userId || workerOnly) return;
    fetchAll();
    // Season & rate bisa diubah dari perangkat lain: ambil ulang saat kembali ke tab ini
    window.addEventListener("focus", fetchAll);
    return () => window.removeEventListener("focus", fetchAll);
  }, [userId, workerOnly, fetchAll]);
  // Sinkronkan season dari URL (link langsung / back-forward)
  useEffect(() => {
    if (urlSeasonId && urlSeasonId !== activeSeasonId) {
      setActiveSeasonId(urlSeasonId);
    }
  }, [urlSeasonId]);
  useEffect(() => {
    if (seasons.length > 0 && !activeSeasonId) {
      const active = seasons.find((s) => s.isActive) || seasons[0];
      setActiveSeasonId(active.id);
    }
  }, [seasons]);

  const latestStamp = getLatestRateEntry(activeSeason)?.effectiveDate
    ? String(getLatestRateEntry(activeSeason).effectiveDate)
    : null;

  useEffect(() => {
    if (!activeSeason?.id || !latestStamp) return;
    const latest = getLatestRateEntry(activeSeason);
    const seenKey = `jokicalm_price_seen_${activeSeason.id}`;
    const seenTimestamp = localStorage.getItem(seenKey);
    if (seenTimestamp !== latestStamp) {
      setPriceNotif(latest);
    }
  }, [activeSeason?.id, latestStamp]);
  const handleSelectSeason = (id) => {
    setActiveSeasonId(id);
    setActivePage("data", id);
  };

  const handleGoToOrder = ({ seasonId, workerName, orderId, date }) => {
    if (seasonId) setActiveSeasonId(String(seasonId));
    setFocusOrder({ workerName, orderId, date });
    setActivePage("data", seasonId ? String(seasonId) : activeSeasonId);
  };

  const handleGoToWorker = (workerName) => {
    setFocusWorker(workerName);
    setActivePage("workers");
  };
  if (checking)
    return (
      <ShellSkeleton
        page={location.pathname.startsWith("/login") ? null : activePage}
      />
    );

  if (!user)
    return (
      <div
        style={{
          width: "100vw",
          height: "100vh",
          position: "relative",
          backgroundColor: "#0D0D0D",
        }}
      >
        <SoftAurora
          speed={0.6}
          scale={1.5}
          brightness={1}
          color1="#10B981"
          color2="#06B6D4"
          noiseFrequency={2.5}
          noiseAmplitude={1}
          bandHeight={0.5}
          bandSpread={1}
          octaveDecay={0.1}
          layerOffset={0}
          colorSpeed={1}
          enableMouseInteraction
          mouseInfluence={0.25}
        />
        <LoginPage onLoginSuccess={setUser} />
      </div>
    );

  // Sudah login tapi masih di /login atau /admin kosong -> masuk dashboard
  // Alamat lama Script Konten (bookmark, tab yang masih terbuka)
  if (/^\/admin\/script-konten(\/|$)/.test(location.pathname))
    return <Navigate to={/\/riwayat\/?$/.test(location.pathname) ? "/admin/script/history" : "/admin/script"} replace />;
  if (/^\/(login|admin)\/?$/.test(location.pathname))
    return <Navigate to={workerOnly ? "/admin/my-work" : "/admin/dashboard"} replace />;

  const renderPage = () => {
    if (workerOnly && activePage === "dashboard") return <Navigate to="/admin/my-work" replace />;
    if (workerOnly && activePage !== "myWork" && activePage !== "profile") return <AccessDenied />;
    switch (activePage) {
      case "myWork":
        return user.workerAccess ? <AccountActivityPage key="myWork" section="worker" /> : <AccessDenied />;
      case "profile":
        return user.workerAccess && user.workerId ? <WorkerProfilePage /> : <AccessDenied />;
      case "myAdminIds":
        return user.role === "admin" ? <AccountActivityPage key="myAdminIds" section="admin" /> : <AccessDenied />;
      case "dashboard":
        return (
          <DashboardPage
            onNavigate={setActivePage}
            seasons={seasons}
            seasonsLoading={seasonsLoading}
            user={user}
          />
        );
      case "data":
        return (
          <DataPage
            season={activeSeason}
            user={user}
            focusOrder={focusOrder}
            onFocusHandled={() => setFocusOrder(null)}
            onGoToWorker={handleGoToWorker}
          />
        );
      case "newSeason":
        return user.role === "owner" ? (
          <NewSeasonPage
            onCreated={async (id) => {
              await fetchAll(); // sidebar memakai daftar season di sini, bukan milik NewSeasonPage
              handleSelectSeason(id);
            }}
          />
        ) : (
          <AccessDenied />
        );
      case "workers":
        return (
          <WorkersPage
            isOwner={user.role === "owner"}
            seasons={seasons}
            activeSeasonId={activeSeasonId}
            onGoToOrder={handleGoToOrder}
            focusWorker={focusWorker}
            onFocusWorkerHandled={() => setFocusWorker(null)}
          />
        );
      case "analytics":
        return (
          <AnalyticsHub
            season={activeSeason}
            seasons={seasons}
            isOwner={user.role === "owner"}
          />
        );
      case "rates":
        return user.role === "owner" ? (
          <RateConfigPage seasons={seasons} onRefresh={fetchAll} />
        ) : (
          <AccessDenied />
        );
      case "admins":
        return user.role === "owner" ? <AdminsPage /> : <AccessDenied />;
      case "auditLog":
        return user.role === "owner" ? <AuditLogPage key={user.id} accountId={user.id} /> : <AccessDenied />;
      case "workerRegistry":
        return user.role === "owner" ? (
          <WorkerRegistryPage />
        ) : (
          <AccessDenied />
        );
      case "siteSettings":
        return user.role === "owner" ? <SiteSettingsPage /> : <AccessDenied />;
      case "spenders":
        return user.role === "owner" ? <SpendersPage /> : <AccessDenied />;
      case "vip":
        return user.role === "owner" ? <VipPage /> : <AccessDenied />;
      case "scriptKonten":
        return user.role === "owner" ? <ScriptKontenPage key={user.id} accountId={user.id} /> : <AccessDenied />;
      default:
        return <NotFoundInApp />;
    }
  };

  return (
    <div
      style={{
        display: "flex",
        height: "100vh",
        overflow: "hidden",
        background: C.bg,
      }}
    >
      {/* Overlay mobile */}
      {priceNotif && (
        <PriceUpdateNotif entry={priceNotif} onClose={handleClosePriceNotif} />
      )}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.6)",
            zIndex: 40,
          }}
        />
      )}

      <div style={{ display: sidebarHiddenDesktop ? "none" : "contents" }}>
        <Sidebar
          activePage={activePage}
          activeSeasonId={activeSeasonId}
          onNavigate={(page) => {
            setActivePage(page);
            setSidebarOpen(false);
          }}
          onSelectSeason={(id) => {
            handleSelectSeason(id);
            setSidebarOpen(false);
          }}
          seasons={seasons}
          onRefresh={fetchAll}
          user={user}
          onLogout={handleLogout}
          isOpen={sidebarOpen}
          onAvatarUpdate={handleAvatarUpdate}
        />
      </div>

      <div
        style={{
          flex: 1,
          minWidth: 0,
          height: "100%",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <main style={{ flex: 1, minHeight: 0, overflowY: "auto", scrollbarGutter: activePage === "workers" ? "stable" : undefined }}>
          {/* Bar atas: hamburger + theme toggle (mobile & desktop).
              Mobile: buka/tutup sidebar overlay. Desktop: tampil/sembunyikan sidebar.
              Ada di dalam <main> (sticky) supaya scrollbar penuh dari atas layar. */}
          <div
            className="mobile-hamburger"
            style={{
              display: "flex",
              position: "sticky",
              top: 0,
              zIndex: 60,
              height: "58px",
              boxSizing: "border-box",
              flexShrink: 0,
              gap: "0.5rem",
              alignItems: "center",
              padding: "0.75rem 1rem",
              background: C.bg,
            }}
          >
            <div className="header-button-group" style={{ "--group-border": C.border, "--group-hover": C.bgHover }}>
              <button
                onClick={() =>
                  isMobile ? setSidebarOpen((v) => !v) : setSidebarHidden((v) => !v)
                }
                title={
                  isMobile
                    ? "Menu"
                    : sidebarHidden
                      ? "Tampilkan sidebar"
                      : "Sembunyikan sidebar"
                }
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: "34px",
                  height: "34px",
                  background: C.bgPanel,
                  border: `1px solid ${C.border}`,
                  color: C.yellow,
                  cursor: "pointer",
                  padding: 0,
                  fontFamily: "monospace",
                  fontSize: "1rem",
                  lineHeight: 1,
                }}
              >
                ☰
              </button>
              <LanguageToggle />
              <ThemeToggle iconOnly />
            </div>
          </div>
          <ErrorBoundary key={activePage}>
            <Suspense fallback={
              <PageLoadingSkeleton page={activePage} adminView={user.role === "admin"} />
            }>
              {renderPage()}
            </Suspense>
          </ErrorBoundary>
        </main>
      </div>
    </div>
  );
}


export default AdminApp;