export const CATEGORIES = [
  "JOKI RANK",
  "JOKI GENDONG",
  "JOKI RISING",
  "JOKI MONTAGE",
];

export const PAYMENTS = ["QRIS", "BCA", "DANA", "SPAY", "SEABANK", "OVO", "GOPAY"];

export const DEFAULT_TIERS = ["GM", "EPIC", "LEGEND", "MAWI", "HONOR", "GLORY", "IMO"];

const WIB_OFFSET_MS = 7 * 60 * 60 * 1000;

export const getOrderDateTimeWib = (value) => {
  const timestamp = value ? new Date(value).getTime() : NaN;
  if (!Number.isFinite(timestamp)) return { date: "", time: "" };

  const [date, time] = new Date(timestamp + WIB_OFFSET_MS).toISOString().split("T");
  return { date, time: time.slice(0, 5) };
};

// "HH:MM" dari jam sekarang
export const getCurrentTime = () => {
  const t = new Date();
  return `${String(t.getHours()).padStart(2, "0")}:${String(
    t.getMinutes(),
  ).padStart(2, "0")}`;
};

// Angka -> "150.000" (kosong tetap kosong)
export const formatRupiahInput = (val) =>
  val === "" || val === undefined || val === null
    ? ""
    : Number(String(val).replace(/\./g, "")).toLocaleString("id-ID");

// Ambil digit saja dari input
export const toRawDigits = (str) => str.replace(/\./g, "").replace(/\D/g, "");