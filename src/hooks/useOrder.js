import { useState, useCallback } from "react";
import * as orderService from "../services/orderService";

const useOrder = () => {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const run = async (fn) => {
    setLoading(true);
    setError(null);
    try {
      return await fn();
    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const fetchDashboard = useCallback(
    () =>
      run(async () => {
        const res = await orderService.getDashboardSummary();
        setDashboard(res.data);
        return res.data;
      }),
    [],
  );

  const create = (body) => run(async () => orderService.createOrder(body));
  const update = (id, body) =>
    run(async () => orderService.updateOrder(id, body));
  const remove = (id) => run(async () => orderService.deleteOrder(id));
  const markPaid = (id, name, isPaid) =>
    run(async () => orderService.markWorkerPaid(id, name, isPaid));

  return {
    dashboard,
    loading,
    error,
    fetchDashboard,
    create,
    update,
    remove,
    markPaid,
  };
};

export default useOrder;
