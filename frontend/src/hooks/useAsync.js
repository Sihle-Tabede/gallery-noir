import { useEffect, useState } from 'react';

/**
 * Runs an async loader whenever `deps` change and ignores results that arrive
 * after the component unmounted or the inputs changed.
 */
export function useAsync(loader, deps, initialData = null) {
  const [state, setState] = useState({ data: initialData, loading: true, key: deps });

  useEffect(() => {
    let active = true;
    loader()
      .then((data) => active && setState({ data, loading: false, key: deps }))
      .catch(() => active && setState({ data: initialData, loading: false, key: deps }));
    return () => {
      active = false;
    };
    // The caller owns the dependency list, exactly like useEffect.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  const stale = state.key.length !== deps.length || state.key.some((value, i) => value !== deps[i]);
  return { data: stale ? initialData : state.data, loading: stale || state.loading };
}
