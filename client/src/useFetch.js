import { useCallback, useEffect, useState } from "react";
import axios from "./axios"; // Use centralized Axios instance with baseURL + withCredentials

const useFetch = (url) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let stale = false;
    setLoading(true);
    setError(null);
    setData([]);

    axios
      .get(url) // Backend base URL handled
      .then((res) => {
        if (!stale) setData(res.data);
      })
      .catch((err) => {
        if (!stale)
          setError(err.response?.data?.message || "Something went wrong");
      })
      .finally(() => {
        if (!stale) setLoading(false);
      });

    return () => {
      stale = true;
    };
  }, [url, attempt]);

  const reFetch = useCallback(() => setAttempt((n) => n + 1), []);

  return { data, setData, loading, error, reFetch };
};

export default useFetch;
