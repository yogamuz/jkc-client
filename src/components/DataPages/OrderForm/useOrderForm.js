import { useState } from "react";

// State form order + semua setter worker (dipakai Add & Edit modal).
// createEmptyWorker: factory untuk worker baru saat klik "+ TAMBAH WORKER".
const useOrderForm = (initialForm, createEmptyWorker) => {
  const [form, setForm] = useState(initialForm);
  const [openBonus, setOpenBonus] = useState({});
  const [errors, setErrors] = useState({});

  const setField = (key, val) => {
    setForm((f) => ({ ...f, [key]: val }));
    setErrors((e) => (e[key] ? { ...e, [key]: undefined } : e));
  };

  const setWorkerName = (i, val) =>
    setForm((f) => {
      const workers = [...f.workers];
      workers[i] = { ...workers[i], name: val };
      return { ...f, workers };
    });

  const setRankBreakdown = (i, tier, val) =>
    setForm((f) => {
      const workers = [...f.workers];
      const rb = { ...workers[i].rankBreakdown };
      const bb = { ...(workers[i].bonusBreakdown || {}) };
      if (val === "" || Number(val) === 0) {
        delete rb[tier];
        delete bb[tier];
      } else {
        rb[tier] = Number(val);
      }
      workers[i] = { ...workers[i], rankBreakdown: rb, bonusBreakdown: bb };
      return { ...f, workers };
    });

  const setBonusBreakdown = (i, tier, val) =>
    setForm((f) => {
      const workers = [...f.workers];
      const bb = { ...(workers[i].bonusBreakdown || {}) };
      if (val === "" || Number(val) === 0) delete bb[tier];
      else bb[tier] = Number(val);
      workers[i] = { ...workers[i], bonusBreakdown: bb };
      return { ...f, workers };
    });

  const setCustomSalary = (i, val) =>
    setForm((f) => {
      const workers = [...f.workers];
      workers[i] = { ...workers[i], customSalary: val };
      return { ...f, workers };
    });

  const addWorker = () =>
    setForm((f) => ({
      ...f,
      workers: [...f.workers, createEmptyWorker()],
    }));

  const removeWorker = (i) => {
    setOpenBonus({});
    setForm((f) => ({
      ...f,
      workers: f.workers.filter((_, idx) => idx !== i),
    }));
  };

  // Validasi field wajib. return true kalau lolos.
  const validate = () => {
    const newErrors = {};
    if (!form.customerName.trim())
      newErrors.customerName = "Nama customer wajib diisi.";
    if (!form.price) newErrors.price = "Harga wajib diisi.";
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return false;
    }
    setErrors({});
    return true;
  };

  return {
    form,
    setForm,
    errors,
    setField,
    openBonus,
    setOpenBonus,
    setWorkerName,
    setRankBreakdown,
    setBonusBreakdown,
    setCustomSalary,
    addWorker,
    removeWorker,
    validate,
  };
};

export default useOrderForm;
