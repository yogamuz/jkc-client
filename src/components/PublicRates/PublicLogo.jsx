import { Link } from "react-router-dom";

const PublicLogo = () => (
  <Link to="/" style={{ display: "block", width: 96, margin: "0 auto 1rem" }}>
    <img src="/logo-jokicalm-kucing-transparan.png" alt="JOKICALM" width={96} height={96} style={{ display: "block" }} />
  </Link>
);

export default PublicLogo;
