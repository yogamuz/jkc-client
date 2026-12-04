import { Skeleton } from "../components/ui/Skeleton";
import { ActivityLoadingContent } from "../components/skeletons/AccountActivitySkeleton";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ClipboardList, CircleCheck, Clock3, Wallet, Banknote, CircleDollarSign } from "lucide-react";
import CircuitBg from "../components/ui/CircuitBg";
import CornerGlow from "../components/ui/CornerGlow";
import ConfirmModal from "../components/ui/ConfirmModal";
import DatePicker from "../components/ui/DatePicker";
import { useTheme } from "../context/ThemeContext";
import { cell, getInputS, glassCard, glow, tableAction, tableFrame, tableHeader, tableRow, useDataPageColors } from "../constants/dataPage.constants";
import { getAccountActivity, setAdminFeePaid, setAllAdminFeesPaid } from "../services/authService";

const currency = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 });
const dateFormat = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric" });
const formatDate = (date) => date ? dateFormat.format(new Date(date)).toLowerCase() : "";

const dateKey = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
};

const seasonKey = (row) => row.seasonId || row.seasonName;

const AccountActivityPage = ({ section, accountId, backLink }) => {
  const admin = section === "admin";
  const C = useDataPageColors();
  const { theme } = useTheme();
  const inputStyle = { ...getInputS(C), width: "auto", colorScheme: theme };
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(null);
  const [paymentNotice, setPaymentNotice] = useState("");
  const [bulkPayment, setBulkPayment] = useState(null);
  const [filter, setFilter] = useState("");
  const [season, setSeason] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  useEffect(() => {
    let active = true;
    getAccountActivity(section, accountId)
      .then((result) => { if (active) setData(result); })
      .catch((err) => { if (active) setError(err.message); });
    return () => { active = false; };
  }, [section, accountId]);

  const save = async (orderId, isPaid) => {
    setBusy(orderId);
    setError("");
    setPaymentNotice("");
    try {
      const result = await setAdminFeePaid(accountId, orderId, isPaid);
      setData((current) => ({
        ...current,
        history: current.history.map((row) => row.orderId === orderId ? { ...row, isAdminFeePaid: result.isPaid } : row),
      }));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(null);
    }
  };

  const payAllUnpaid = async () => {
    if (busy || !bulkPayment) return;
    setBusy("bulk");
    setError("");
    setPaymentNotice("");
    try {
      const result = await setAllAdminFeesPaid(accountId, bulkPayment.orderIds);
      setData((current) => ({ ...current, history: result.history }));
      setPaymentNotice(`${result.updatedCount} ID ditandai PAID.`);
      setBulkPayment(null);
    } catch (err) {
      setError(err.message);
      setBulkPayment(null);
    } finally {
      setBusy(null);
    }
  };

  const history = data?.history || [];
  const ownerView = admin && Boolean(accountId);
  const unpaidRows = ownerView ? history.filter((row) => !row.isAdminFeePaid) : [];
  const seasons = new Map(history.map((row) => [seasonKey(row), row.seasonName]));
  const dateFiltered = Boolean(dateFrom || dateTo);
  const paid = (row) => admin ? row.isAdminFeePaid : row.isPaid;
  const scopedRows = history.filter((row) => {
    if (season && seasonKey(row) !== season) return false;
    if (!dateFiltered) return true;
    const date = dateKey(row.date || row.inputAt);
    return Boolean(date) && (!dateFrom || date >= dateFrom) && (!dateTo || date <= dateTo);
  });
  const visibleRows = scopedRows.filter((row) => !filter || Boolean(paid(row)) === (filter === "PAID"));
  const totals = scopedRows.reduce((result, row) => {
    const count = admin ? row.idCount : 1;
    const amount = admin ? row.adminFeeTotal : row.jobSalary;
    const group = paid(row) ? result.paid : result.unpaid;
    group.count += count || 0;
    group.amount += amount || 0;
    return result;
  }, { paid: { count: 0, amount: 0 }, unpaid: { count: 0, amount: 0 } });
  const title = backLink ? "Pembayaran Admin" : admin ? "Rekap ID Admin" : "Order Saya";
  const emptyHistory = admin ? "Belum ada ID admin yang tercatat." : "Belum ada order yang ditugaskan ke worker ini.";
  const unitLabel = admin ? "ID" : "ORDER";
  const summary = [
    { label: `TOTAL ${unitLabel}`, value: totals.paid.count + totals.unpaid.count, color: C.yellow, icon: ClipboardList },
    { label: `PAID ${unitLabel}`, value: totals.paid.count, color: C.cyan, icon: CircleCheck },
    { label: `UNPAID ${unitLabel}`, value: totals.unpaid.count, color: C.magenta, icon: Clock3 },
    { label: `TOTAL FEE`, value: currency.format(totals.paid.amount + totals.unpaid.amount), color: C.yellow, icon: Wallet },
    { label: `PAID FEE`, value: currency.format(totals.paid.amount), color: C.cyan, icon: Banknote },
    { label: `UNPAID FEE`, value: currency.format(totals.unpaid.amount), color: C.magenta, icon: CircleDollarSign },
  ];
  const controlSize = { width: "132px", height: "34px", boxSizing: "border-box" };
  const filterLabel = {
    fontSize: "0.52rem", color: C.muted, fontWeight: 900,
    letterSpacing: "2px", display: "block", marginBottom: "3px",
  };
  const filterSelect = (value) => ({
    ...inputStyle, ...controlSize, background: C.trackBg, padding: "5px 10px", fontSize: "0.75rem",
    color: value ? C.cyan : C.muted, borderColor: value ? C.cyan : C.border,
  });

  return (
    <section
      className="relative z-[1] overflow-hidden"
      style={{
        color: C.text,
        background: accountId && !backLink ? C.panel : C.bg,
        padding: accountId && !backLink ? "1rem" : "clamp(1rem, 4vw, 2.5rem)",
        minHeight: accountId && !backLink ? undefined : "100vh",
      }}
    >
      {(!accountId || backLink) && <><CircuitBg /><CornerGlow /></>}
      <div className="@container relative z-[1] flex min-w-0 flex-col gap-6">
        {backLink}
        <header>
          {data?.name && <p className="mb-2 text-xs font-bold uppercase tracking-widest" style={{ color: C.muted, marginBottom: "0.5rem" }}>{data.name}</p>}
          <h1
            className="font-black uppercase"
            style={{
              color: C.yellow,
              fontSize: accountId && !backLink ? "1.25rem" : "clamp(2rem, 8vw, 4rem)",
              lineHeight: 1,
              letterSpacing: accountId && !backLink ? undefined : "-2px",
              textShadow: glow(theme, `0 0 40px ${C.yellow}60`),
            }}
          >
            {title}
          </h1>
          <div aria-hidden="true" className="h-0.5 w-10" style={{ background: C.yellow, marginTop: "0.75rem" }} />
        </header>
        {error && <p role="alert">{error}</p>}
        {paymentNotice && <p role="status" style={{ color: C.cyan }}>{paymentNotice}</p>}
        {!data && !error && <ActivityLoadingContent ownerView={ownerView} />}
        {data && !data.linked && <p>Akun belum terhubung ke worker aktif. Hubungi owner.</p>}
        {data?.linked && (
          <>
            <div className="grid grid-cols-2 gap-2 @min-[480px]:grid-cols-3 @min-[480px]:gap-3" aria-label="Ringkasan">
              {summary.map(({ label, value, color, icon: Icon }) => (
                <div key={label} style={{ ...glassCard(color, C), padding: "clamp(0.55rem, 2.5cqw, 1rem)", containerType: "inline-size" }}>
                  <Icon aria-hidden="true" size={16} strokeWidth={1.5}
                    style={{ position: "absolute", top: "9px", right: "9px", color, opacity: 0.7 }} />
                  <div className="text-xs font-bold uppercase tracking-wide" style={{ color, fontSize: "clamp(0.55rem, 9cqw, 0.75rem)", marginBottom: "0.6rem", paddingRight: "18px" }}>
                    {label}
                  </div>
                  <p
                    className="font-black leading-none"
                    style={{
                      color,
                      fontSize: ownerView
                        ? "clamp(0.75rem, 13cqw, 1.5rem)"
                        : typeof value === "string"
                          ? "clamp(0.66rem, 9cqw, 1.06rem)"
                          : "clamp(0.75rem, 11cqw, 1.25rem)",
                      overflowWrap: "anywhere",
                    }}
                  >
                    {value}
                  </p>
                </div>
              ))}
            </div>
            <section className="flex flex-col gap-3" aria-label="Orders">
              {ownerView && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={Boolean(busy) || unpaidRows.length === 0}
                    className="disabled:opacity-50"
                    style={tableAction(C)}
                    onClick={() => setBulkPayment({
                      orderIds: unpaidRows.map((row) => row.orderId),
                      total: unpaidRows.reduce((sum, row) => sum + row.adminFeeTotal, 0),
                    })}
                  >
                    {busy === "bulk" ? <Skeleton as="span" w={96} h={10} /> : "PAY ALL UNPAID"}
                  </button>
                </div>
              )}
              <div className="flex flex-wrap items-end gap-2">
                <div>
                  <span style={filterLabel}>FROM</span>
                  <DatePicker locale="en-GB" ariaLabel="From date" value={dateFrom} onChange={setDateFrom} style={controlSize} />
                </div>
                <div>
                  <span style={filterLabel}>TO</span>
                  <DatePicker locale="en-GB" ariaLabel="To date" value={dateTo} onChange={setDateTo} style={controlSize} />
                </div>
                <label>
                  <span style={filterLabel}>PAYMENT</span>
                  <select value={filter} onChange={(event) => setFilter(event.target.value)} style={filterSelect(filter)}>
                    <option value="">ALL</option>
                    <option value="UNPAID">UNPAID</option>
                    <option value="PAID">PAID</option>
                  </select>
                </label>
                <label>
                  <span style={filterLabel}>SEASON</span>
                  <select value={season} onChange={(event) => setSeason(event.target.value)} style={filterSelect(season)}>
                    <option value="">ALL SEASONS</option>
                    {[...seasons].map(([id, name]) => <option key={id} value={id}>{name}</option>)}
                  </select>
                </label>
                {(filter || season || dateFiltered) && (
                  <button type="button" style={{ ...tableAction(C, C.magenta), height: controlSize.height }}
                    onClick={() => {
                      setFilter("");
                      setSeason("");
                      setDateFrom("");
                      setDateTo("");
                    }}
                  >
                    RESET
                  </button>
                )}
              </div>
              {visibleRows.length === 0 ? (
                <p
                  role="status"
                  className="rounded border p-3"
                  style={{ borderColor: C.border, color: C.muted, background: C.panel }}
                >
                  {history.length
                    ? "Tidak ada data yang cocok dengan filter."
                    : emptyHistory}
                </p>
              ) : (
                <div style={tableFrame(C)}>
                  <div style={{ overflowX: "auto" }}>
                    <table style={{ borderCollapse: "collapse", minWidth: "620px", width: "100%" }}>
                      <thead><tr style={{ borderBottom: `1px solid ${C.border}` }}>
                        <th scope="col" style={tableHeader(C)}>Order / ID customer</th>
                        <th scope="col" style={tableHeader(C)}>DATE</th>
                        <th scope="col" style={tableHeader(C)}>Season</th>
                        <th scope="col" style={tableHeader(C)}>{admin ? "ID COUNT" : "Status order"}</th>
                        <th scope="col" style={tableHeader(C)}>Fee</th>
                        <th scope="col" style={tableHeader(C)}>PAYMENT</th>
                        {ownerView && <th scope="col" style={tableHeader(C)}>Tindakan</th>}
                      </tr></thead>
                      <tbody>{visibleRows.map((row, index) => {
                        const isPaid = paid(row);
                        return (
                          <tr key={row.orderId} style={tableRow(index, C)}>
                            <td style={cell(true, C)}>{row.customerName}</td>
                            <td style={cell(false, C)}>{formatDate(row.date || row.inputAt) || "—"}</td>
                            <td style={cell(false, C)}>{row.seasonName}</td>
                            <td style={{ ...cell(false, C), whiteSpace: "normal", overflowWrap: "anywhere" }}>{admin ? row.idCount : row.status}</td>
                            <td style={{ ...cell(true, C), color: isPaid ? C.cyan : C.magenta }}>{currency.format((admin ? row.adminFeeTotal : row.jobSalary) || 0)}</td>
                            <td style={cell(false, C)}>
                              <span style={{ ...tableAction(C, isPaid ? C.cyan : C.muted), background: isPaid ? C.cyanBg : "transparent", display: "inline-block" }}>
                                {isPaid ? "PAID" : "UNPAID"}
                              </span>
                            </td>
                            {ownerView && <td style={cell(false, C)}>
                              <button type="button" disabled={Boolean(busy)} style={tableAction(C)} className="disabled:opacity-50"
                                onClick={() => save(row.orderId, !isPaid)}>
                                {busy === row.orderId ? <Skeleton as="span" w={72} h={10} /> : isPaid ? "MARK UNPAID" : "MARK PAID"}
                              </button>
                            </td>}
                          </tr>
                        );
                      })}</tbody>
                    </table>
                  </div>
                </div>
              )}
            </section>
          </>
        )}
        {bulkPayment && createPortal(
          <ConfirmModal
            open
            title="PAY ALL UNPAID"
            message={`Tandai ${bulkPayment.orderIds.length} ID (${currency.format(bulkPayment.total)}) milik ${data.name} sebagai PAID, termasuk ID di luar filter aktif?`}
            confirmText="MARK ALL PAID"
            variant="info"
            loading={Boolean(busy)}
            onConfirm={payAllUnpaid}
            onCancel={() => { if (!busy) setBulkPayment(null); }}
          />,
          document.body,
        )}
      </div>
    </section>
  );
};

export default AccountActivityPage;
