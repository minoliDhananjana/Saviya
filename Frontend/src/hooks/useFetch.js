import { useState, useEffect, useCallback, useRef } from "react";

export default function useFetch(fn, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const requestId = useRef(0);

  const run = useCallback(async () => {
    // Tag each call so a slower, older request can't overwrite the result of
    // a newer one that resolved first (e.g. rapid filter-chip switching).
    const id = ++requestId.current;
    setLoading(true);
    setError(null);
    try {
      const result = await fn();
      if (id !== requestId.current) return;
      setData(result);
    } catch (err) {
      if (id !== requestId.current) return;
      setError(err?.response?.data?.message || err.message || "Something went wrong");
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => { run(); }, [run]);

  return { data, loading, error, refetch: run };
}
