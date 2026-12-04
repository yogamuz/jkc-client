// Input bintang per tier + tombol/input bonus untuk satu worker.
const TierStarInput = ({
  C,
  inputS,
  tier,
  w,
  i,
  openBonus,
  setOpenBonus,
  setRankBreakdown,
  setBonusBreakdown,
}) => {
  const stars = w.rankBreakdown[tier] || 0;
  const bonus = w.bonusBreakdown?.[tier] || 0;
  const bonusKey = `${i}-${tier}`;
  const showBonus = stars > 0 && (bonus > 0 || openBonus[bonusKey]);

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: showBonus ? "auto 55px auto" : "auto 55px",
        alignItems: "center",
        columnGap: "4px",
        rowGap: "4px",
      }}
    >
      <span
        style={{
          fontSize: "0.6rem",
          fontWeight: 900,
          fontFamily: "monospace",
          color: C.muted,
          letterSpacing: "1px",
        }}
      >
        {tier}
      </span>
      <input
        type="number"
        min="0"
        style={{
          ...inputS,
          width: "55px",
          padding: "4px 6px",
          fontSize: "0.8rem",
        }}
        placeholder="0"
        value={w.rankBreakdown[tier] || ""}
        onChange={(e) => setRankBreakdown(i, tier, e.target.value)}
      />
      {showBonus && <span />}

      {stars > 0 && (
        <>
          <span />
          {showBonus ? (
            <input
              type="number"
              min="0"
              autoFocus={!bonus}
              title="Bonus (tidak dihitung ke gaji)"
              style={{
                ...inputS,
                width: "55px",
                padding: "4px 6px",
                fontSize: "0.8rem",
                border: `1px dashed ${C.cyan}`,
              }}
              placeholder="0"
              value={w.bonusBreakdown?.[tier] || ""}
              onChange={(e) => setBonusBreakdown(i, tier, e.target.value)}
            />
          ) : (
            <button
              type="button"
              onClick={() =>
                setOpenBonus((o) => ({
                  ...o,
                  [bonusKey]: true,
                }))
              }
              style={{
                ...inputS,
                width: "55px",
                padding: "4px 0",
                fontSize: "0.8rem",
                textAlign: "center",
                cursor: "pointer",
                color: C.cyan,
                border: `1px dashed ${C.cyan}`,
                background: "transparent",
              }}
            >
              <span
                style={{
                  fontSize: "0.6rem",
                  fontWeight: 900,
                  letterSpacing: "1px",
                }}
              >
                + BONUS
              </span>
            </button>
          )}
          {showBonus && (
            <button
              type="button"
              onClick={() => {
                setBonusBreakdown(i, tier, "");
                setOpenBonus((o) => ({
                  ...o,
                  [bonusKey]: false,
                }));
              }}
              title="Hapus bonus"
              style={{
                background: "transparent",
                border: "none",
                color: C.muted,
                cursor: "pointer",
                fontWeight: 900,
                fontSize: "0.7rem",
                padding: 0,
              }}
            >
              ✕
            </button>
          )}
        </>
      )}
    </div>
  );
};

export default TierStarInput;
