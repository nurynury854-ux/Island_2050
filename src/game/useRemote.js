// ─────────────────────────────────────────────────────────────
//  useRemote: loads something from the internet inside a page.
//
//  React idea: a "hook" is a reusable piece of component logic.
//  This one runs `load()` (any function returning a promise) and
//  gives back { status, data, retry }, where status is
//  'loading', 'ready' or 'error'. It loads again when anything
//  in `deps` changes (e.g. the difficulty filter).
// ─────────────────────────────────────────────────────────────

import { useEffect, useState } from 'react';

export function useRemote(load, deps = []) {
  const [state, setState] = useState({ status: 'loading', data: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let current = true; // ignore answers that arrive after the page moved on
    setState((s) => ({ status: 'loading', data: s.data }));
    load().then(
      (data) => current && setState({ status: 'ready', data }),
      (err) => {
        console.warn('Online data unavailable:', err?.message ?? err);
        if (current) setState({ status: 'error', data: null });
      },
    );
    return () => {
      current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, attempt]);

  return { ...state, retry: () => setAttempt((a) => a + 1) };
}
