import { useCallback, useEffect, useState } from 'react';
import { errorMessage } from '../lib/errors';

/** Loads an admin list and reports failures instead of hiding them. `load` must be stable. */
export function useAdminList(load) {
  const [state, setState] = useState({ items: null, error: '' });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let active = true;
    load()
      .then((items) => active && setState({ items, error: '' }))
      .catch((error) => active && setState({
        items: null,
        error: errorMessage(error, 'The studio server did not answer. Please reload the page.'),
      }));
    return () => {
      active = false;
    };
  }, [load, version]);

  const reload = useCallback(() => setVersion((current) => current + 1), []);
  return { ...state, reload };
}
