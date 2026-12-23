import {
  LayoutDashboard,
  Database,
  Users,
  BarChart2,
  SlidersHorizontal,
  History,
  UserCheck,
  UserRound,
  Globe,
  Trophy,
  Crown,
  MessageSquare,
  EllipsisVertical,
  ChevronDown,
  ChevronRight,
  Undo2,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useSidebarColors } from "./SidebarTokens";
import { useTheme } from "../../../context/ThemeContext";
import SeasonNameEditor from "../../DataPages/SeasonNameEditor";
import SeasonActions from "../../DataPages/SeasonActions";
import { updateNavOrder } from "../../../services/authService";

// Klik biasa tetap SPA; Ctrl/Cmd/Shift/klik tengah dibiarkan ke browser (tab baru)
const linkClick = (e, fn) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
  e.preventDefault();
  fn();
};

// Urutan menu bisa diatur sendiri; disimpan per akun di server (sama di semua device),
// localStorage hanya cadangan agar menu langsung tampil.
const navOrderKey = (user) => `jokicalm_nav_order_${user?.id || user?._id || user?.username || "me"}`;
const readOrder = (key) => {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    return Array.isArray(saved) ? saved : null;
  } catch {
    return null;
  }
};
// Urutan yang disimpan selama sesi ini; data user dari login/getMe bisa lebih lama dari simpanan terakhir.
const sessionOrders = new Map();
const initialOrder = (user, key) => {
  if (sessionOrders.has(key)) return sessionOrders.get(key);
  if (Array.isArray(user?.navOrder)) return user.navOrder;
  return readOrder(key);
};
// Item yang tersimpan dipakai sesuai urutan simpanan; menu baru (belum tersimpan) ditaruh di akhir.
const applyOrder = (items, order) => {
  if (!order) return items;
  const rank = new Map(order.map((key, i) => [key, i]));
  return items
    .map((item, i) => ({ item, i }))
    .sort((a, b) => (rank.get(a.item.key) ?? order.length + a.i) - (rank.get(b.item.key) ?? order.length + b.i))
    .map(({ item }) => item);
};

// Kursor sarung tangan (grab/grabbing) warna biru (cyan tema terang) untuk mode terang,
// karena kursor bawaan berwarna putih dan kurang terlihat di latar terang.
const gloveCursor = (closed, fallback) => {
  const top = closed ? [12, 11, 11, 12.5] : [9, 6.5, 6, 8];
  const d = `M9 18V${top[0]}a1.5 1.5 0 0 1 3 0V14V${top[1]}a1.5 1.5 0 0 1 3 0V14V${top[2]}a1.5 1.5 0 0 1 3 0V14V${top[3]}`
    + "a1.5 1.5 0 0 1 3 0V20c0 5-3 8-7.5 8h-1.5c-3 0-4.5-1.5-6-3.5L3.5 19a1.6 1.6 0 0 1 2.6-1.9L9 20Z";
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='20' height='23' viewBox='0 0 28 32'><path d='${d}' `
    + "fill='#0089A0' stroke='#1A1A1A' stroke-width='1.4' stroke-linejoin='round'/></svg>";
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}") 10 11, ${fallback}`;
};
const GLOVE_LIGHT = { grab: gloveCursor(false, "grab"), grabbing: gloveCursor(true, "grabbing") };

const SidebarNav = ({
  activePage,
  activeSeasonId,
  seasons,
  onRefresh,
  user,
  onNavigate,
  onSelectSeason,
  onOpenManageAdmin,
}) => {
  const C = useSidebarColors();
  const { theme } = useTheme();
  const [dataOpen, setDataOpen] = useState(true);
  const [seasonMenuId, setSeasonMenuId] = useState(null); // season yang tombol aksinya sedang dibuka
  const currentSeasonId = seasons.find((s) => s.isActive)?.id; // yang dipakai aplikasi = aktif terbaru
  const seasonListRef = useRef(null);
  const activeSeasonIndex = seasons.findIndex((s) => s.id === activeSeasonId);
  // Gulir daftar season sampai yang sedang dipilih terlihat (tanpa ikut menggulir sidebar)
  useEffect(() => {
    const list = seasonListRef.current;
    const row = list?.children[activeSeasonIndex];
    if (!row) return;
    const top = row.getBoundingClientRect().top - list.getBoundingClientRect().top;
    if (top < 0) list.scrollTop += top;
    else if (top + row.offsetHeight > list.clientHeight) list.scrollTop += top + row.offsetHeight - list.clientHeight;
  }, [activeSeasonId, activeSeasonIndex, dataOpen]);
  const orderKey = navOrderKey(user);
  const [order, setOrder] = useState(() => initialOrder(user, orderKey));
  // Riwayat urutan sebelumnya (untuk undo), berlaku selama halaman terbuka
  const [history, setHistory] = useState([]);
  // Mode atur (seperti iPhone): tahan menu ±0,5 detik -> semua menu bergoyang,
  // menu bisa diseret ke mana saja dan menu lain bergeser memberi tempat.
  const [arranging, setArranging] = useState(false);
  const [drag, setDrag] = useState(null); // { from, to, dy, height }
  const navRef = useRef(null);
  const itemEls = useRef(new Map());
  const press = useRef(null);
  const suppressClick = useRef(false);

  const navItemStyle = (isActive) => ({
    display: "flex",
    alignItems: "center",
    gap: "0.6rem",
    width: "100%",
    padding: "0.65rem 1.25rem",
    background: isActive ? C.activeBg : "transparent",
    border: "none",
    borderLeft: isActive ? `4px solid ${C.yellow}` : "4px solid transparent",
    color: isActive ? C.yellow : C.muted,
    fontWeight: isActive ? 900 : 700,
    fontSize: "0.72rem",
    letterSpacing: "1.5px",
    cursor: "pointer",
    textAlign: "left",
    fontFamily: "'Courier New', monospace",
    textTransform: "uppercase",
    transition: "color 0.15s, background 0.15s, border-left-color 0.15s",
    textDecoration: "none",
  });

  const hoverOn = (e, isActive) => {
    if (!isActive) {
      e.currentTarget.style.background = C.bgHover;
      e.currentTarget.style.color = C.text;
    }
  };
  const hoverOff = (e, isActive) => {
    if (!isActive) {
      e.currentTarget.style.background = "transparent";
      e.currentTarget.style.color = C.muted;
    }
  };

  // Default (urutan awal): menu admin/owner dulu, lalu menu pribadi (Order Saya, ID Saya, Profile)
  const allItems = [
    {
      key: "dashboard",
      show: Boolean(user?.role !== "worker"),
      node: (
      <a
        href="/admin/dashboard"
        onClick={(e) => linkClick(e, () => onNavigate("dashboard"))}
        style={navItemStyle(activePage === "dashboard")}
        onMouseEnter={(e) => hoverOn(e, activePage === "dashboard")}
        onMouseLeave={(e) => hoverOff(e, activePage === "dashboard")}
      >
        <LayoutDashboard size={14} strokeWidth={2} />
        {user?.role === "admin" ? "Rate Harga" : "Dashboard"}
      </a>
      ),
    },
    {
      key: "data",
      show: Boolean(user?.role !== "worker"),
      node: (
      <div>
        <button
          onClick={() => setDataOpen((v) => !v)}
          style={{
            ...navItemStyle(activePage === "data" && !activeSeasonId),
            justifyContent: "space-between",
          }}
          onMouseEnter={(e) =>
            hoverOn(e, activePage === "data" && !activeSeasonId)
          }
          onMouseLeave={(e) =>
            hoverOff(e, activePage === "data" && !activeSeasonId)
          }
        >
          <span
            style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}
          >
            <Database size={14} strokeWidth={2} />
            Data
          </span>
          {dataOpen ? (
            <ChevronDown size={12} strokeWidth={2} />
          ) : (
            <ChevronRight size={12} strokeWidth={2} />
          )}
        </button>

        {dataOpen && (
          <div
            style={{
              background: C.submenuBg,
              borderBottom: `1px solid ${C.border}`,
            }}
          >
            {seasons.length === 0 ? (
              <div
                style={{
                  padding: "0.5rem 1.25rem 0.5rem 2.5rem",
                  fontSize: "0.6rem",
                  color: C.dimmed,
                  fontFamily: "'Courier New', monospace",
                  letterSpacing: "1px",
                  fontWeight: 700,
                }}
              >
                NO SEASONS
              </div>
            ) : (
              <div ref={seasonListRef} className="sidebar-season-list" style={{ "--season-scroll": C.cyan }}>
              {seasons.map((s) => {
                const isActive =
                  activePage === "data" && activeSeasonId === s.id;
                return (
                  <div key={s.id} style={{ display: "flex", flexWrap: "wrap", alignItems: "center" }}>
                    <a
                      href={`/admin/data/${s.id}`}
                      onClick={(e) => linkClick(e, () => onSelectSeason(s.id))}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.5rem",
                        flex: 1,
                        minWidth: 0,
                        padding: "0.5rem 0.5rem 0.5rem 2.5rem",
                        background: isActive ? C.activeBgSoft : "transparent",
                        border: "none",
                        borderLeft: isActive
                          ? `4px solid ${C.yellow}`
                          : "4px solid transparent",
                        color: isActive ? C.yellow : C.muted,
                        fontWeight: isActive ? 900 : 800,
                        fontSize: "0.7rem",
                        letterSpacing: "1.5px",
                        cursor: "pointer",
                        textAlign: "left",
                        fontFamily: "'Courier New', monospace",
                        textTransform: "uppercase",
                        transition:
                          "color 0.15s, background 0.15s, border-left-color 0.15s",
                        textDecoration: "none",
                      }}
                      onMouseEnter={(e) => {
                        if (!isActive) {
                          e.currentTarget.style.background = C.bgHover;
                          e.currentTarget.style.color = C.text;
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!isActive) {
                          e.currentTarget.style.background = "transparent";
                          e.currentTarget.style.color = C.muted;
                        }
                      }}
                    >
                      <span
                        title={s.id === currentSeasonId ? "Season aktif" : undefined}
                        style={{
                          width: "5px",
                          height: "5px",
                          background: s.id === currentSeasonId ? C.cyan : C.dimmed,
                          flexShrink: 0,
                          display: "inline-block",
                          borderRadius: "50%",
                          boxShadow: s.id === currentSeasonId ? `0 0 4px ${C.cyan}` : "none",
                        }}
                      />
                      {s.name}
                    </a>
                    {user?.role === "owner" && (
                      <>
                        {seasonMenuId === s.id && (
                          <>
                            <SeasonActions
                              season={s}
                              seasons={seasons}
                              selectedSeasonId={activeSeasonId}
                              onSelectSeason={onSelectSeason}
                              onChanged={onRefresh}
                            />
                            <SeasonNameEditor season={s} onSaved={onRefresh} />
                          </>
                        )}
                        <button
                          type="button"
                          title="Aksi season"
                          aria-label={`Aksi season ${s.name}`}
                          aria-expanded={seasonMenuId === s.id}
                          onClick={() => setSeasonMenuId((id) => (id === s.id ? null : s.id))}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            background: "transparent",
                            border: "none",
                            color: seasonMenuId === s.id ? C.yellow : C.muted,
                            padding: "6px 4px",
                            marginRight: "8px",
                            cursor: "pointer",
                          }}
                        >
                          <EllipsisVertical size={14} />
                        </button>
                      </>
                    )}
                  </div>
                );
              })}
              </div>
            )}
            {user?.role === "owner" && (
              <a
                href="/admin/new-season"
                onClick={(e) => linkClick(e, () => onNavigate("newSeason"))}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  width: "100%",
                  padding: "0.5rem 1.25rem 0.5rem 2.5rem",
                  background: "transparent",
                  border: "none",
                  borderLeft: "4px solid transparent",
                  color: C.dimmed,
                  fontWeight: 700,
                  fontSize: "0.65rem",
                  letterSpacing: "1.5px",
                  cursor: "pointer",
                  textAlign: "left",
                  fontFamily: "'Courier New', monospace",
                  textTransform: "uppercase",
                  textDecoration: "none",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = C.cyan;
                  e.currentTarget.style.borderLeftColor = C.cyan;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = C.dimmed;
                  e.currentTarget.style.borderLeftColor = "transparent";
                }}
              >
                <span style={{ fontSize: "0.9rem" }}>＋</span>
                Season Baru
              </a>
            )}
          </div>
        )}
      </div>
      ),
    },
    {
      key: "workers",
      show: Boolean(user?.role !== "worker"),
      node: (
      <a
        href="/admin/workers"
        onClick={(e) => linkClick(e, () => onNavigate("workers"))}
        style={navItemStyle(activePage === "workers")}
        onMouseEnter={(e) => hoverOn(e, activePage === "workers")}
        onMouseLeave={(e) => hoverOff(e, activePage === "workers")}
      >
        <Users size={14} strokeWidth={2} />
        Workers
      </a>
      ),
    },
    {
      key: "analytics",
      show: Boolean(user?.role !== "worker" && user?.role === "owner"),
      node: (
        <a
          href="/admin/analytics"
          onClick={(e) => linkClick(e, () => onNavigate("analytics"))}
          style={navItemStyle(activePage === "analytics")}
          onMouseEnter={(e) => hoverOn(e, activePage === "analytics")}
          onMouseLeave={(e) => hoverOff(e, activePage === "analytics")}
        >
          <BarChart2 size={14} strokeWidth={2} />
          Analytics
        </a>
      ),
    },
    {
      key: "rates",
      show: Boolean(user?.role !== "worker" && user?.role === "owner"),
      node: (
        <a
          href="/admin/rates"
          onClick={(e) => linkClick(e, () => onNavigate("rates"))}
          style={navItemStyle(activePage === "rates")}
          onMouseEnter={(e) => hoverOn(e, activePage === "rates")}
          onMouseLeave={(e) => hoverOff(e, activePage === "rates")}
        >
          <SlidersHorizontal size={14} strokeWidth={2} />
          Rate Config
        </a>
      ),
    },
    {
      key: "auditLog",
      show: Boolean(user?.role !== "worker" && user?.role === "owner"),
      node: (
        <a
          href="/admin/audit-log"
          onClick={(e) => linkClick(e, () => onNavigate("auditLog"))}
          style={navItemStyle(activePage === "auditLog")}
          onMouseEnter={(e) => hoverOn(e, activePage === "auditLog")}
          onMouseLeave={(e) => hoverOff(e, activePage === "auditLog")}
        >
          <History size={14} strokeWidth={2} />
          Audit Log
        </a>
      ),
    },
    {
      key: "workerRegistry",
      show: Boolean(user?.role !== "worker" && user?.role === "owner"),
      node: (
        <a
          href="/admin/worker-registry"
          onClick={(e) => linkClick(e, () => onNavigate("workerRegistry"))}
          style={navItemStyle(activePage === "workerRegistry")}
          onMouseEnter={(e) => hoverOn(e, activePage === "workerRegistry")}
          onMouseLeave={(e) => hoverOff(e, activePage === "workerRegistry")}
        >
          <UserCheck size={14} strokeWidth={2} />
          Kelola Worker
        </a>
      ),
    },
    {
      key: "spenders",
      show: Boolean(user?.role !== "worker" && user?.role === "owner"),
      node: (
        <a
          href="/admin/spenders"
          onClick={(e) => linkClick(e, () => onNavigate("spenders"))}
          style={navItemStyle(activePage === "spenders")}
          onMouseEnter={(e) => hoverOn(e, activePage === "spenders")}
          onMouseLeave={(e) => hoverOff(e, activePage === "spenders")}
        >
          <Trophy size={14} strokeWidth={2} />
          Top Spender
        </a>
      ),
    },
    {
      key: "vip",
      show: Boolean(user?.role !== "worker" && user?.role === "owner"),
      node: (
        <a
          href="/admin/vip"
          onClick={(e) => linkClick(e, () => onNavigate("vip"))}
          style={navItemStyle(activePage === "vip")}
          onMouseEnter={(e) => hoverOn(e, activePage === "vip")}
          onMouseLeave={(e) => hoverOff(e, activePage === "vip")}
        >
          <Crown size={14} strokeWidth={2} />
          VIP
        </a>
      ),
    },
    {
      key: "scriptKonten",
      show: Boolean(user?.role !== "worker" && user?.role === "owner"),
      node: (
        <a
          href="/admin/script-konten"
          onClick={(e) => linkClick(e, () => onNavigate("scriptKonten"))}
          style={navItemStyle(activePage === "scriptKonten")}
          onMouseEnter={(e) => hoverOn(e, activePage === "scriptKonten")}
          onMouseLeave={(e) => hoverOff(e, activePage === "scriptKonten")}
        >
          <MessageSquare size={14} strokeWidth={2} />
          Script Konten
        </a>
      ),
    },
    {
      key: "siteSettings",
      show: Boolean(user?.role !== "worker" && user?.role === "owner"),
      node: (
        <a
          href="/admin/site-settings"
          onClick={(e) => linkClick(e, () => onNavigate("siteSettings"))}
          style={navItemStyle(activePage === "siteSettings")}
          onMouseEnter={(e) => hoverOn(e, activePage === "siteSettings")}
          onMouseLeave={(e) => hoverOff(e, activePage === "siteSettings")}
        >
          <Globe size={14} strokeWidth={2} />
          Halaman Harga
        </a>
      ),
    },
    {
      key: "admins",
      show: Boolean(user?.role !== "worker" && user?.role === "owner"),
      node: (
        <a
          href="/admin/admins"
          onClick={(e) => linkClick(e, onOpenManageAdmin)}
          style={navItemStyle(activePage === "admins")}
          onMouseEnter={(e) => hoverOn(e, activePage === "admins")}
          onMouseLeave={(e) => hoverOff(e, activePage === "admins")}
        >
          <Users size={14} strokeWidth={2} />
          Account
        </a>
      ),
    },
    {
      key: "myWork",
      show: Boolean(user?.workerAccess),
      node: (
        <a href="/admin/my-work" onClick={(event) => linkClick(event, () => onNavigate("myWork"))} style={navItemStyle(activePage === "myWork")}>
          <Users size={14} strokeWidth={2} />
          Order Saya
        </a>
      ),
    },
    {
      key: "myAdminIds",
      show: Boolean(user?.role === "admin"),
      node: (
        <a href="/admin/my-admin-ids" onClick={(event) => linkClick(event, () => onNavigate("myAdminIds"))} style={navItemStyle(activePage === "myAdminIds")}>
          <Database size={14} strokeWidth={2} />
          ID SAYA
        </a>
      ),
    },
    {
      key: "profile",
      show: Boolean(user?.workerAccess && user?.workerId),
      node: (
        <a href="/admin/profile" onClick={(event) => linkClick(event, () => onNavigate("profile"))} style={navItemStyle(activePage === "profile")}>
          <UserRound size={14} strokeWidth={2} />
          Profile
        </a>
      ),
    },
  ];
  const visible = allItems.filter((item) => item.show);
  const items = applyOrder(visible, order);

  const writeLocal = (keys) => {
    try {
      if (keys) localStorage.setItem(orderKey, JSON.stringify(keys));
      else localStorage.removeItem(orderKey);
    } catch { /* storage tidak tersedia */ }
  };
  const writeOrder = (keys) => {
    setOrder(keys);
    sessionOrders.set(orderKey, keys);
    writeLocal(keys);
    // [] = urutan default (null di server berarti belum pernah diatur)
    updateNavOrder(keys || []).catch(() => { /* gagal simpan ke server: tetap tersimpan di browser ini */ });
  };

  // Sinkron saat login: urutan dari akun menimpa cadangan lokal; urutan lama
  // yang hanya ada di browser ini diunggah sekali ke akun.
  useEffect(() => {
    if (sessionOrders.has(orderKey)) return;
    if (Array.isArray(user?.navOrder)) {
      writeLocal(user.navOrder.length ? user.navOrder : null);
    } else if (user?.navOrder === null && order?.length) {
      updateNavOrder(order).catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderKey]);
  const saveOrder = (next) => {
    setHistory((h) => [...h, order]); // simpan urutan sebelum diubah
    writeOrder(next.map((item) => item.key));
  };
  const moveItem = (from, to) => {
    if (to < 0 || to >= items.length || from === to) return;
    const next = [...items];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    saveOrder(next);
  };
  // Undo: kembali ke urutan sebelum perubahan terakhir
  const undoOrder = () => {
    if (!history.length) return;
    writeOrder(history[history.length - 1]);
    setHistory((h) => h.slice(0, -1));
  };

  const LONG_PRESS_MS = 450;
  const MOVE_TOLERANCE = 8;

  // Cegah halaman ikut scroll (sentuhan) selama menu diseret
  const blockTouchScroll = (e) => e.preventDefault();

  const finishPress = () => {
    const p = press.current;
    if (!p) return;
    clearTimeout(p.timer);
    window.removeEventListener("pointermove", p.onMove);
    window.removeEventListener("pointerup", p.onUp);
    window.removeEventListener("pointercancel", p.onCancel);
    document.removeEventListener("touchmove", blockTouchScroll);
    press.current = null;
  };

  const beginDrag = (p) => {
    p.dragging = true;
    p.rects = items.map((it) => itemEls.current.get(it.key)?.getBoundingClientRect());
    suppressClick.current = true;
    document.addEventListener("touchmove", blockTouchScroll, { passive: false });
    setArranging(true);
    setDrag({ from: p.index, to: p.index, dy: 0, height: p.rects[p.index]?.height || 0 });
  };

  const onPointerDown = (e, index) => {
    if (e.button !== 0 || press.current) return;
    const p = { index, startX: e.clientX, startY: e.clientY, dragging: false, timer: null };
    p.onMove = (ev) => {
      const dx = ev.clientX - p.startX;
      const dy = ev.clientY - p.startY;
      if (!p.dragging) {
        if (Math.hypot(dx, dy) < MOVE_TOLERANCE) return;
        // Belum mode atur: bergerak sebelum ditahan lama = scroll/klik biasa
        if (!arranging) return finishPress();
        beginDrag(p);
      }
      // Posisi tujuan: banyaknya menu lain yang titik tengahnya di atas titik tengah menu yang diseret
      const r = p.rects[p.index];
      const center = r.top + r.height / 2 + dy;
      let to = 0;
      p.rects.forEach((rect, i) => {
        if (i !== p.index && rect && rect.top + rect.height / 2 < center) to += 1;
      });
      p.to = to;
      setDrag((d) => d && { ...d, dy, to });
    };
    p.onUp = () => {
      if (p.dragging) {
        moveItem(p.index, p.to ?? p.index);
        setDrag(null);
        // click (kalau ada) terjadi sebelum timer ini; setelahnya klik normal lagi
        setTimeout(() => { suppressClick.current = false; }, 0);
      }
      finishPress();
    };
    p.onCancel = () => {
      setDrag(null);
      suppressClick.current = false;
      finishPress();
    };
    if (!arranging) {
      p.timer = setTimeout(() => {
        navigator.vibrate?.(15); // getar singkat di HP yang mendukung
        beginDrag(p);
      }, LONG_PRESS_MS);
    }
    press.current = p;
    window.addEventListener("pointermove", p.onMove);
    window.addEventListener("pointerup", p.onUp);
    window.addEventListener("pointercancel", p.onCancel);
  };

  // Klik setelah menyeret / saat mode atur tidak dianggap klik menu
  // (hanya untuk item menu; tombol SELESAI & reset tetap bisa diklik)
  const onClickCapture = (e) => {
    if (!e.target.closest?.("[data-nav-item]")) return;
    if (suppressClick.current || arranging) {
      e.preventDefault();
      e.stopPropagation();
      suppressClick.current = false;
    }
  };

  // Keluar mode atur: klik di luar menu atau tekan Esc
  useEffect(() => {
    if (!arranging) { suppressClick.current = false; return; }
    const onOutside = (e) => { if (!navRef.current?.contains(e.target)) setArranging(false); };
    const onKey = (e) => { if (e.key === "Escape") setArranging(false); };
    document.addEventListener("pointerdown", onOutside);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onOutside);
      document.removeEventListener("keydown", onKey);
    };
  }, [arranging]);

  useEffect(() => () => finishPress(), []);

  // Geser menu lain memberi tempat untuk menu yang sedang diseret
  const shiftFor = (i) => {
    if (!drag || i === drag.from) return 0;
    if (drag.from < drag.to && i > drag.from && i <= drag.to) return -drag.height;
    if (drag.from > drag.to && i >= drag.to && i < drag.from) return drag.height;
    return 0;
  };

  const doneBtn = {
    display: "flex", alignItems: "center", justifyContent: "center", flex: 1, padding: "0.45rem",
    background: "transparent", border: `1px solid ${C.yellow}`, color: C.yellow,
    fontFamily: "'Courier New', monospace", fontSize: "0.6rem", fontWeight: 900, letterSpacing: "1.5px", cursor: "pointer",
  };

  return (
    <nav ref={navRef} onClickCapture={onClickCapture}
      style={{ flex: 1, padding: "0.5rem 0", userSelect: "none", WebkitUserSelect: "none", WebkitTouchCallout: "none" }}>
      <style>{`
        @keyframes jcNavWiggle { 0%,100% { transform: rotate(-0.6deg); } 50% { transform: rotate(0.6deg); } }
        .jc-nav-wiggle { animation: jcNavWiggle 0.28s ease-in-out infinite; transform-origin: 50% 50%; }
        .jc-nav-wiggle:nth-child(2n) { animation-delay: -0.14s; animation-duration: 0.3s; }
        @media (prefers-reduced-motion: reduce) { .jc-nav-wiggle { animation: none; } }
      `}</style>
      {items.map((item, index) => {
        const dragging = drag && drag.from === index;
        return (
          <div
            key={item.key}
            ref={(el) => (el ? itemEls.current.set(item.key, el) : itemEls.current.delete(item.key))}
            onPointerDown={(e) => onPointerDown(e, index)}
            onContextMenu={(e) => { if (press.current || arranging) e.preventDefault(); }}
            onDragStart={(e) => e.preventDefault()}
            data-nav-item=""
            title={arranging ? undefined : "Tahan untuk mengatur urutan menu (keyboard: Alt + ↑/↓)"}
            onKeyDown={(e) => {
              if (!e.altKey || (e.key !== "ArrowUp" && e.key !== "ArrowDown")) return;
              e.preventDefault();
              moveItem(index, index + (e.key === "ArrowUp" ? -1 : 1));
            }}
            style={{
              position: "relative",
              zIndex: dragging ? 5 : 1,
              touchAction: arranging ? "none" : "auto",
              transform: dragging
                ? `translateY(${drag.dy}px) scale(1.03)`
                : `translateY(${shiftFor(index)}px)`,
              transition: dragging || !drag ? "none" : "transform 0.2s ease",
              boxShadow: dragging ? "0 10px 24px rgba(0,0,0,0.35)" : "none",
              background: dragging ? C.bgHover : "transparent",
              cursor: arranging
                ? (theme === "light" ? GLOVE_LIGHT : { grab: "grab", grabbing: "grabbing" })[dragging ? "grabbing" : "grab"]
                : undefined,
            }}
          >
            {/* Menu bergoyang saat mode atur; selama itu menu tidak bisa diklik */}
            <div className={arranging && !dragging ? "jc-nav-wiggle" : undefined}
              aria-hidden={arranging || undefined} style={{ pointerEvents: arranging ? "none" : "auto" }}>
              {item.node}
            </div>
          </div>
        );
      })}

      {/* Petunjuk & tombol di bawah, supaya posisi menu tidak bergeser saat mode atur dimulai */}
      {arranging && (
        <div role="status" style={{
          padding: "0.75rem 1.25rem 0", fontFamily: "'Courier New', monospace", fontSize: "0.58rem",
          fontWeight: 700, letterSpacing: "1px", color: C.muted,
        }}>
          Seret menu untuk mengubah urutan.
        </div>
      )}
      {arranging && (
        <div style={{ display: "flex", gap: 6, padding: "0.5rem 1.25rem 0.25rem" }}>
          <button type="button" onClick={() => setArranging(false)} style={doneBtn}>SELESAI</button>
          {history.length > 0 && (
            <button type="button" title="Undo perubahan terakhir" aria-label="Undo perubahan terakhir" onClick={undoOrder}
              style={{
                display: "inline-flex", alignItems: "center", justifyContent: "center", width: 32, padding: 0,
                background: "transparent", border: `1px solid ${C.magenta}`, color: C.magenta, cursor: "pointer", flexShrink: 0,
              }}>
              <Undo2 size={14} strokeWidth={2.25} />
            </button>
          )}
        </div>
      )}
    </nav>
  );
};

export default SidebarNav;