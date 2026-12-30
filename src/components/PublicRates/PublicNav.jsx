import { Link, useLocation } from "react-router-dom";
import { useTheme } from "../../context/ThemeContext";
import { PAGE_META } from "../../constants/seo";

const NAV_ITEMS = [
  { to: PAGE_META.home.path, label: "Beranda" },
  { to: PAGE_META.priceList.path, label: "Price List" },
  { to: PAGE_META.mabarVip.path, label: "Mabar VIP" },
  { to: PAGE_META.caraOrder.path, label: "Cara Order" },
];

// Menu antar halaman publik (<a href> asli, supaya bisa dibaca Google)
const PublicNav = () => {
  const { pathname } = useLocation();
  const isLight = useTheme().theme === "light";
  const accent = isLight ? "#8a6508" : "#FFE600";

  return (
    <nav aria-label="Halaman JOKICALM" style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0.25rem 1.1rem", marginTop: "1.5rem" }}>
      {NAV_ITEMS.map(({ to, label }) => (
        <Link
          key={to}
          to={to}
          aria-current={pathname === to ? "page" : undefined}
          style={{
            padding: "0.4rem 0",
            fontFamily: "'Courier New', Courier, monospace",
            fontSize: "0.75rem",
            fontWeight: 700,
            textDecoration: pathname === to ? "underline" : "none",
            textUnderlineOffset: "4px",
            color: pathname === to ? accent : isLight ? "#5f5347" : "#A8A8B2",
          }}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
};

export default PublicNav;
