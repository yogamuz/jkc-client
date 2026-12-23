import { useSidebarColors } from "./sidebar/SidebarTokens";
import SidebarUserInfo from "./sidebar/SidebarUserInfo";
import SidebarNav from "./sidebar/SidebarNav";

// Orang berjalan keluar pintu; lucide tidak punya icon ini
const ExitDoorIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M10 2H3v20h7" />
    <circle cx="16" cy="4.5" r="2" fill="currentColor" stroke="none" />
    <path d="M10 12l1.5-3 3.5-.5 2 3.5h4" />
    <path d="M15 8.5L13.5 14l3.5 3v5" />
    <path d="M13.5 14L12 18H8" />
  </svg>
);

const Sidebar = ({
  activePage,
  activeSeasonId,
  onNavigate,
  onSelectSeason,
  seasons = [],
  onRefresh,
  user,
  onLogout,
  isOpen,
  onAvatarUpdate,
}) => {
  const C = useSidebarColors();

  return (
    <>
      <aside
        className={`app-sidebar ${isOpen ? "sidebar-open" : ""}`}
        style={{
          width: "220px",
          background: C.bgPanel,
          borderRight: `1px solid ${C.border}`,
          display: "flex",
          flexDirection: "column",
          flexShrink: 0,
          position: "sticky",
          top: 0,
          overflowY: "auto",
        }}
      >
        {/* Logo */}
        <div
          style={{
            padding: "1rem 1.25rem",
            borderBottom: `1px solid ${C.border}`,
            background: C.bg,
            flexShrink: 0,
            position: "relative",
            overflow: "hidden",
            height: "70px",
            boxSizing: "border-box",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "100%",
              height: "2px",
              background: C.yellow,
            }}
          />
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              marginTop: "4px",
            }}
          >
            <div
              style={{
                fontSize: "1.1rem",
                fontWeight: 900,
                letterSpacing: "1px",
                color: C.yellow,
                fontFamily: "'Courier New', monospace",
                lineHeight: 1,
              }}
            >
              JOKI CALM
            </div>
          </div>
          <div
            style={{
              fontSize: "0.55rem",
              fontWeight: 700,
              color: C.muted,
              marginTop: "4px",
              fontFamily: "'Courier New', monospace",
              letterSpacing: "3px",
            }}
          >
            MANAGEMENT SYSTEM
          </div>
        </div>

        <SidebarUserInfo user={user} onAvatarUpdate={onAvatarUpdate} />

        <SidebarNav
          activePage={activePage}
          activeSeasonId={activeSeasonId}
          seasons={seasons}
          onRefresh={onRefresh}
          user={user}
          onNavigate={onNavigate}
          onSelectSeason={onSelectSeason}
          onOpenManageAdmin={() => onNavigate("admins")}
        />

        {/* Logout */}
        <div
          style={{
            padding: "1rem 1.25rem",
            borderTop: `1px solid ${C.border}`,
            flexShrink: 0,
          }}
        >
          <button
            onClick={onLogout}
            style={{
              width: "100%",
              padding: "0.6rem",
              background: C.magenta,
              border: `1px solid ${C.magenta}`,
              color: "#FFFFFF",
              fontWeight: 900,
              fontSize: "0.68rem",
              letterSpacing: "3px",
              cursor: "pointer",
              fontFamily: "'Courier New', monospace",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "0.5rem",
              boxShadow: `0 0 8px ${C.magenta}33`,
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.boxShadow = `0 0 14px ${C.magenta}99`;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.boxShadow = `0 0 8px ${C.magenta}33`;
            }}
          >
            <ExitDoorIcon />
            LOGOUT
          </button>
        </div>
      </aside>

    </>
  );
};

export default Sidebar;