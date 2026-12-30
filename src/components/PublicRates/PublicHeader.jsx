import { Skeleton as Skel } from "../ui/Skeleton";
import { DEFAULT_ANNOUNCEMENT } from "./publicRates.utils";

const PublicHeader = ({
  data,
  site,
  siteLoading,
  isLight,
  textPrimary,
  textMuted,
  accent,
}) => (
  <div style={{ textAlign: "center", marginBottom: "2.5rem" }}>
    <div
      style={{
        fontSize: "0.65rem",
        fontWeight: 700,
        letterSpacing: "4px",
        color: textMuted,
        marginBottom: "6px",
      }}
    ></div>
    <h1
      style={{
        fontSize: "clamp(1.5rem, 7vw, 2.25rem)",
        fontWeight: 900,
        color: textPrimary,
        margin: 0,
        letterSpacing: "-1px",
        textTransform: "uppercase",
        lineHeight: 1,
      }}
    >
      Price List Joki ML {data?.seasonName}
    </h1>
    <p
      style={{
        textAlign: "center",
        color: isLight ? "#0891b2" : "#00E5FF",
        fontSize: "clamp(0.7rem, 3.2vw, 0.8rem)",
        lineHeight: 1.6,
        maxWidth: "520px",
        margin: "1.25rem auto 2rem",
      }}
    >
      {siteLoading ? (
        <span style={{ display: "block" }}>
          <Skel h={11} style={{ margin: "0 auto 8px" }} />
          <Skel h={11} w="75%" style={{ margin: "0 auto" }} />
        </span>
      ) : (
        <span style={{ whiteSpace: "pre-line" }}>
          {site?.announcementText || DEFAULT_ANNOUNCEMENT}
        </span>
      )}
      <br />
      <br />
      <strong>
        Harga di update{" "}
        {data?.updatedAt
          ? new Date(data.updatedAt).toLocaleDateString("id-ID", {
              day: "numeric",
              month: "long",
            })
          : "20 Oktober"}
      </strong>
    </p>
    <div
      style={{
        width: "48px",
        height: "2px",
        background: accent,
        margin: "12px auto 0",
        boxShadow: `0 0 8px ${accent}`,
      }}
    />
  </div>
);

export default PublicHeader;
