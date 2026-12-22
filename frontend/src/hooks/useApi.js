// ============================================================
// Hook générique pour appels API avec état loading/error/refetch
// Usage :
//   const { data, loading, error, refetch } = useApi(
//     () => fetchAllProducts(),
//     []
//   );
// ============================================================
import { useCallback, useEffect, useRef, useState } from "react";

export function useApi(fetcher, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  // On garde toujours la dernière version de la fonction
  // pour éviter les fermetures obsolètes
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  // Déclencheur manuel de refetch
  const refetch = useCallback(() => setReloadKey((k) => k + 1), []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    Promise.resolve()
      .then(() => fetcherRef.current())
      .then((result) => {
        if (!cancelled) setData(result);
      })
      .catch((err) => {
        if (!cancelled) setError(err);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, reloadKey]);

  return { data, loading, error, refetch };
}
