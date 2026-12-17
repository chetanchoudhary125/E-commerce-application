import { useCallback, useEffect, useState } from "react";
import { getApiErrorMessage } from "../utils/getApiErrorMessage";

interface FetchState<T> {
  baseKey: string | null;
  resolvedKey: string | null;
  data: T | null;
  error: string | null;
}

export function useFetch<T>(
  fetcher: (signal: AbortSignal) => Promise<T>,
  key: string | null,
) {
  const [state, setState] = useState<FetchState<T>>({
    baseKey: null,
    resolvedKey: null,
    data: null,
    error: null,
  });
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    if (key === null) return;

    const controller = new AbortController();
    const requestKey = `${key}#${reloadToken}`;

    fetcher(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setState({ baseKey: key, resolvedKey: requestKey, data, error: null });
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setState((prev) => ({
            baseKey: key,
            resolvedKey: requestKey,
            data: prev.baseKey === key ? prev.data : null,
            error: getApiErrorMessage(err),
          }));
        }
      });

    return () => controller.abort();
  }, [fetcher, key, reloadToken]);

  const refetch = useCallback(() => {
    setReloadToken((n) => n + 1);
  }, []);

  const hasCurrentBase = key !== null && state.baseKey === key;
  const isLoading = key !== null && !hasCurrentBase;

  return {
    data: hasCurrentBase ? state.data : null,
    error: hasCurrentBase ? state.error : null,
    isLoading,
    refetch,
  };
}
