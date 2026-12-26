import { useTheme } from "../context/ThemeContext";
import { serviceTabAccents } from "../constants/serviceTabAccents";
import SlidingTabs from "./ui/SlidingTabs";

const PricelistTabs = ({ active = "rank", onChange }) => {
  const { theme } = useTheme();
  const isLight = theme === "light";

  const cardBg = isLight ? "#ffffff" : "#141414";
  const text = isLight ? "#1a1a1a" : "#E8E8E8";

  const tabs = [
    { key: "rank", label: "RANK", accent: serviceTabAccents.rank },
    { key: "gendong", label: "GENDONG", accent: serviceTabAccents.gendong },
    { key: "mabar", label: "MABAR", accent: serviceTabAccents.mabar },
    { key: "classic", label: "CLASSIC", accent: serviceTabAccents.classic },
    { key: "rising", label: "MRO", accent: serviceTabAccents.rising },
    { key: "montage", label: "MONTAGE", accent: serviceTabAccents.montage },
  ];
  const accent = (tabs.find((tab) => tab.key === active) || tabs[0]).accent;

  return (
    <SlidingTabs
      tabs={tabs}
      active={active}
      onChange={onChange}
      label="Kategori pricelist"
      className="jc-pricelist-tabs"
      colors={{ panel: cardBg, border: isLight ? "#d4d4d4" : "#404040", text, accent }}
      style={{
        display: "grid", // 3 tombol x 2 baris, semua selebar tombol terlebar
        gridTemplateColumns: "repeat(3, 1fr)",
        width: "max-content",
        maxWidth: "100%",
        margin: "0 auto 1.75rem",
      }}
    />
  );
};

export default PricelistTabs;
