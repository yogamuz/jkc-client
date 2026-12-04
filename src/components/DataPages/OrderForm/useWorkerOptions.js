import { useState, useEffect } from "react";
import { getWorkersList } from "../../../services/orderService";

// Daftar nama worker untuk autocomplete
const useWorkerOptions = (seasonId) => {
  const [workerOptions, setWorkerOptions] = useState([]);

  useEffect(() => {
    getWorkersList(seasonId)
      .then((res) => setWorkerOptions(res.data || []))
      .catch(() => {});
  }, [seasonId]);

  return workerOptions;
};

export default useWorkerOptions;
