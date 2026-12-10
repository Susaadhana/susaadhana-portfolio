import { useEffect, useState } from 'react';

/**
 * Fetches a public JSON endpoint. Returns { status, data } where status is
 * 'loading' | 'ready' | 'error'. Aborts on unmount so stale responses are ignored.
 */
export default function useApi(path, pick) {
  const [state, setState] = useState({ status: 'loading', data: null });

  useEffect(() => {
    const controller = new AbortController();
    fetch(path, { headers: { Accept: 'application/json' }, signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`Request failed: ${res.status}`);
        return res.json();
      })
      .then((json) => setState({ status: 'ready', data: pick ? pick(json) : json }))
      .catch((err) => {
        if (err.name !== 'AbortError') setState({ status: 'error', data: null });
      });
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path]);

  return state;
}
