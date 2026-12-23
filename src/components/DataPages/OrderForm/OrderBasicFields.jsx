import DatePicker from "../../ui/DatePicker";
import { useOrderColor } from "../../../constants/dataPage.constants";
import FieldError from "./FieldError";
import { CATEGORIES, PAYMENTS } from "./orderForm.constants";

// Customer, tanggal+jam, kategori/pembayaran/status, harga, keterangan.
const OrderBasicFields = ({
  C,
  inputS,
  labelS,
  form,
  setField,
  errors,
  customerPlaceholder,
  time,
  onTimeChange,
  statusOptions,
  priceValue,
  onPriceChange,
}) => {
  const colorOf = useOrderColor();
  return (
  <>
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: "0.75rem",
      }}
    >
      <div>
        <label style={labelS}>NAMA CUSTOMER *</label>
        <input
          style={{
            ...inputS,
            ...(errors.customerName && {
              border: `1px solid ${C.magenta}`,
            }),
          }}
          value={form.customerName}
          onChange={(e) => setField("customerName", e.target.value)}
          placeholder={customerPlaceholder}
        />
        <FieldError C={C} message={errors.customerName} />
      </div>
      <div>
        <label style={labelS}>TANGGAL *</label>
        <div style={{ display: "flex", gap: "0.4rem" }}>
          <DatePicker
            value={form.date}
            onChange={(val) => setField("date", val)}
            style={{ ...inputS, width: "100%", boxSizing: "border-box" }}
          />
          <input
            type="time"
            style={{ ...inputS, width: "100px", flexShrink: 0 }}
            value={time}
            onChange={onTimeChange}
          />
        </div>
      </div>
    </div>

    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))",
        gap: "0.75rem",
      }}
    >
      <div>
        <label style={labelS}>KATEGORI *</label>
        <select
          style={{ ...inputS, color: colorOf(form.category) ?? C.text }}
          value={form.category}
          onChange={(e) => setField("category", e.target.value)}
        >
          {CATEGORIES.map((c) => (
            <option key={c} style={{ color: colorOf(c) ?? C.text }}>{c}</option>
          ))}
        </select>
      </div>
      <div>
        <label style={labelS}>PEMBAYARAN</label>
        <select
          style={{ ...inputS, color: colorOf(form.payment) ?? C.text }}
          value={form.payment}
          onChange={(e) => setField("payment", e.target.value)}
        >
          {PAYMENTS.map((p) => (
            <option key={p} style={{ color: colorOf(p) ?? C.text }}>{p}</option>
          ))}
        </select>
      </div>
      <div>
        <label style={labelS}>STATUS</label>
        <select
          style={{ ...inputS, color: colorOf(form.status) ?? C.text }}
          value={form.status}
          onChange={(e) => setField("status", e.target.value)}
        >
          {statusOptions.map((s) => (
            <option key={s} style={{ color: colorOf(s) ?? C.text }}>{s}</option>
          ))}
        </select>
      </div>
    </div>

    <div style={{ maxWidth: "200px" }}>
      <label style={labelS}>HARGA (Rp) *</label>
      <input
        style={{
          ...inputS,
          color: (priceValue && colorOf("HARGA")) || C.text,
          ...(errors.price && { border: `1px solid ${C.magenta}` }),
        }}
        type="text"
        inputMode="numeric"
        value={priceValue}
        onChange={onPriceChange}
        placeholder="150.000"
      />
      <FieldError C={C} message={errors.price} />
    </div>

    <div>
      <label style={labelS}>KETERANGAN (OPSIONAL)</label>
      <input
        style={inputS}
        type="text"
        maxLength={200}
        value={form.keterangan}
        onChange={(e) => setField("keterangan", e.target.value)}
        placeholder="Catatan untuk order ini"
      />
    </div>
  </>
  );
};

export default OrderBasicFields;
