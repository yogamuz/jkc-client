import { lazy, Suspense } from "react";
import { Link, Route, Routes, useParams } from "react-router-dom";

const AdminApp = lazy(() => import("./AdminApp"));
const PublicRatesPage = lazy(() => import("./pages/PublicRatesPage"));
const LinkPage = lazy(() => import("./pages/LinkPage"));

const NotFoundPage = () => (
  <div
    style={{
      minHeight: "100vh",
      background: "#0D0D0D",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      gap: "1rem",
      fontFamily: "'Courier New', monospace",
      color: "#E8E8E8",
    }}
  >
    <div style={{ fontSize: "3rem", fontWeight: 900, letterSpacing: "-2px" }}>
      404
    </div>
    <div style={{ color: "#A8A8B2", fontSize: "0.8rem", letterSpacing: "2px" }}>
      HALAMAN TIDAK DITEMUKAN
    </div>
    <Link
      to="/"
      style={{
        color: "#FFE600",
        border: "1px solid #FFE600",
        padding: "0.5rem 1.25rem",
        fontSize: "0.7rem",
        fontWeight: 900,
        letterSpacing: "2px",
        textDecoration: "none",
      }}
    >
      KE LIST HARGA
    </Link>
  </div>
);

// /pricelist -> season aktif, /pricelist-s42 -> season S42
const PricelistRoute = () => {
  const { slug } = useParams();
  const m = /^pricelist(?:-(.+))?$/i.exec(slug || "");
  if (!m) return <NotFoundPage />;
  return <PublicRatesPage seasonName={m[1] || null} />;
};

function App() {
  return (
    <Suspense fallback={<p role="status">Memuat halaman?</p>}>
      <Routes>
        <Route path="/" element={<LinkPage />} />
        <Route path="/login" element={<AdminApp />} />
        <Route path="/admin/*" element={<AdminApp />} />
        <Route path="/:slug" element={<PricelistRoute />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
export default App;
