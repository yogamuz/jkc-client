import { useState } from "react";
import { Skeleton as Skel } from "../ui/Skeleton";

/* ── Icon tier: skeleton sampai gambar selesai dimuat ── */
const TierIcon = ({ src, alt }) => {
  const [ready, setReady] = useState(false);
  return (
    <span
      style={{
        position: "relative",
        width: 32,
        height: 32,
        flexShrink: 0,
        display: "inline-block",
      }}
    >
      {!ready && (
        <Skel w={32} h={32} r={6} style={{ position: "absolute", inset: 0 }} />
      )}
      <img
        src={src}
        alt={alt}
        onLoad={() => setReady(true)}
        onError={() => setReady(true)}
        style={{
          width: 32,
          height: 32,
          borderRadius: "6px",
          objectFit: "cover",
          display: "block",
          opacity: ready ? 1 : 0,
          transition: "opacity 0.3s ease",
        }}
      />
    </span>
  );
};

export default TierIcon;
