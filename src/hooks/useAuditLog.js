import { useState, useCallback, useRef } from "react";
import * as auditLogService from "../services/auditLogService";

const useAuditLog = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const request = useRef(0);

  const fetchLogs = useCallback(
    async (filters = {}) => {
      const id = ++request.current;
      setLoading(true);
      setError(null);
      try {
        const res = await auditLogService.getAuditLogs(filters);
        if (id === request.current) {
          setLogs(res.data);
          setPagination({ page: res.page ?? 1, totalPages: res.totalPages ?? 1 });
        }
        return res.data;
      } catch (err) {
        if (id === request.current) setError(err.message);
        return null;
      } finally {
        if (id === request.current) setLoading(false);
      }
    },
    [],
  );

  return { logs, loading, error, fetchLogs, pagination };
};

export default useAuditLog;
