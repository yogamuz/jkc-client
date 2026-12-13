const getRatesForOrderDate = (rateHistory, date) => {
  const endOfDay = new Date(`${date}T23:59:59.999+07:00`);
  return rateHistory
    ?.filter((entry) => new Date(entry.effectiveDate) <= endOfDay)
    .sort((a, b) => new Date(b.effectiveDate) - new Date(a.effectiveDate))[0]
    ?.rates;
};

export const estimateWorkerSalary = (rateHistory, { date, category, workers }) => {
  const rates = getRatesForOrderDate(rateHistory, date);
  const rateKey = category.toUpperCase().includes("GENDONG")
    ? "rate_worker_jokgen"
    : "rate_worker_joki";

  let total = 0;
  for (const worker of workers) {
    if (worker.customSalary !== "") {
      total += Number(worker.customSalary);
      continue;
    }

    for (const [tier, stars] of Object.entries(worker.rankBreakdown)) {
      if (!(stars > 0)) continue;

      const rate = rates?.find((entry) => entry.tier.toUpperCase() === tier.toUpperCase())?.[rateKey];
      if (!Number.isFinite(rate)) return null;
      total += rate * stars;
    }
  }

  return total;
};
